#!/usr/bin/env bash
# FreeHarbor 刷新一轮：抓取 → 解析 → 探测 → 真实出网验证 → 质量闸 → 导出 → 推送。
# 由 cron 每 1 小时调用（见 install.sh），flock 防止两轮重叠。
set -euo pipefail

cd "$(dirname "$0")/../.."
ROOT=$PWD
BIN="$ROOT/.bin"
mkdir -p "$BIN"
export PATH="$BIN:$PATH"
export REPO_OWNER="Leechuihui"
export REPO_NAME="FreeHarbor"
# 日志函数必须定义在最前：下面的令牌自举就会用到，晚一行在 set -e 下直接中断本轮
log() { printf '[freeharbor %s] %s\n' "$(date -u '+%F %T UTC')" "$*"; }
# install.sh 落的令牌：clients.mjs / kernel.mjs 走 api.github.com 必须认证，
# 否则一轮就撞上 60 次/时的匿名配额，安装包镜像静默失败、沿用旧数据。
# 令牌可能还没落盘（install.sh 只在首次安装时跑，VPS 不会自动重跑它）：
# 那就自举一次补写。两条路，缺一不可：
#   1) origin 里内嵌的凭据 https://<user>:<token>@github.com/...（install.sh 落的形式）
#   2) git 的 credential helper（credential.helper=store）。VPS 上 origin 常被改成
#      不带凭据的裸 URL，只认第 1 条会永远取到空值、匿名撞 60/h 配额，
#      客户端镜像于是每轮 401 静默失败（data/clients.json 停在旧时间）。
if [ ! -r "$ROOT/.gh-token" ]; then
  tok=$(git remote get-url origin 2>/dev/null \
    | sed -n 's#^https://[^/:]*:\([^@]*\)@github\.com/.*#\1#p')
  if [ -z "$tok" ]; then
    tok=$(printf 'protocol=https\nhost=github.com\n\n' \
      | git credential fill 2>/dev/null \
      | sed -n 's/^password=//p')
  fi
  if [ -n "$tok" ]; then
    printf 'GITHUB_TOKEN=%s\n' "$tok" > "$ROOT/.gh-token"
    chmod 600 "$ROOT/.gh-token"
    log "recovered GITHUB_TOKEN into .gh-token"
  else
    log "no GITHUB_TOKEN available, github api calls stay anonymous (60/h)"
  fi
fi
if [ -r "$ROOT/.gh-token" ]; then
  # shellcheck disable=SC1090
  . "$ROOT/.gh-token"
  export GITHUB_TOKEN
fi

# 保守默认：探测规模小、并发低，减少被上游当成扫描的概率
PROBE_LIMIT="${PROBE_LIMIT:-300}"
VERIFY_CONCURRENCY="${VERIFY_CONCURRENCY:-4}"
NODE_LIMIT="${NODE_LIMIT:-40}"


# 上一轮万一没跑完，本轮直接跳过，记忆留给下一班
exec 9>"$ROOT/.update.lock"
if ! flock -n 9; then
  log "another round is still running, skip"
  exit 0
fi

retry() {
  local tries=$1 delay=$2
  shift 2
  local i=1
  until "$@"; do
    if [ "$i" -ge "$tries" ]; then
      return 1
    fi
    log "retry $i/$tries in ${delay}s: $*"
    sleep "$delay"
    i=$((i + 1))
  done
}

# 随机延迟 0..JITTER 秒，避开固定整点节奏
JITTER="${JITTER:-1200}"
if [ "${JITTER:-0}" -gt 0 ]; then
  delay=$(( RANDOM % JITTER ))
  log "jitter sleep ${delay}s"
  sleep "$delay"
fi
log "start"
git pull --rebase --autostash -q origin main || log "pull failed, continuing with local tree"

# 内核锁版本：与 update.yml 保持同一个 tag，避免配置类别漂移
XRAY_TAG="v26.11.9"
if [ ! -x "$BIN/xray" ]; then
  log "installing xray $XRAY_TAG"
  retry 3 10 bash -c "curl -fsSL --retry 3 'https://github.com/XTLS/Xray-core/releases/download/${XRAY_TAG}/Xray-linux-64.zip' -o /tmp/xray.zip && unzip -o /tmp/xray.zip xray -d '$BIN'"
  chmod +x "$BIN/xray"
fi
"$BIN/xray" version >/dev/null 2>&1 || true

if [ ! -d node_modules ] || [ package-lock.json -nt node_modules/.package-lock.json ]; then
  log "installing npm deps"
  npm ci --omit=dev --no-audit --no-fund
fi

log "fetch"
retry 3 20 node tools/fetch.mjs
node tools/parse.mjs

log "probe"
retry 3 20 node tools/probe.mjs --limit="$PROBE_LIMIT"

log "verify egress"
rm -f data/verified.json
MODE=verified
if ! retry 2 30 env VERIFY_CONCURRENCY="$VERIFY_CONCURRENCY" node tools/verify.mjs; then
  MODE=degraded
  log "egress verification failed twice, degraded mode (tcp only)"
fi

log "quality gate ($MODE)"
if [ "$MODE" = degraded ]; then
  node tools/quality-gate.mjs --degraded
else
  node tools/quality-gate.mjs
fi

# 全站上限：只保留延迟最低的 NODE_LIMIT 条已出网节点，其余不参与导出。
# 必须排在质量闸门之后：闸门按 verified.json 的 ok 条数计，MIN_OK 默认 25，
# 若先削到 20 条，非退化轮就会以「仅 20 条 < 25」被闸门直接卡死。
if [ "${NODE_LIMIT:-0}" -gt 0 ]; then
  # MAX_LATENCY_MS：按 TCP 探测延迟上限筛选（0=不限）。新加坡保底仍强制入选。
  NODE_LIMIT="$NODE_LIMIT" SG_MIN="${SG_MIN:-2}" SG_CACHE="data/sg-cache.json" SG_TTL_H="${SG_TTL_H:-24}" MAX_LATENCY_MS="${MAX_LATENCY_MS:-0}" node -e '
    const fs = require("fs");
    const p = "data/verified.json";
    const list = JSON.parse(fs.readFileSync(p, "utf8"));
    const limit = +process.env.NODE_LIMIT;
    const sgMin = +process.env.SG_MIN;
    const maxLat = +process.env.MAX_LATENCY_MS || 0;
    // 真新加坡：优先 IP 地理国家 SG；名字只认明确标记，避免 .sg SNI / 误伤
    let geoCache = {};
    try { geoCache = JSON.parse(fs.readFileSync("data/geo-cache.json", "utf8")); } catch { geoCache = {}; }
    const namePat = /(singapore|新加坡|🇸🇬|(^|[\s#\-_.])sg[-_])/i;
    const isSg = (n) => {
      const host = String(n.dial || n.host || "");
      const g = geoCache[host];
      if (g && String(g.cc || "").toUpperCase() === "SG") return true;
      const blob = String(n.name || "") + " " + String((n.raw || n.uri || "").slice(0, 200));
      return namePat.test(blob);
    };
    const keyOf = (n) => n.uri || n.raw || n.host + ":" + n.port;

    // TCP 探测延迟表（data/checked.json）
    let checked = [];
    try { checked = JSON.parse(fs.readFileSync("data/checked.json", "utf8")); } catch { checked = []; }
    const tcpMap = new Map();
    for (const n of checked) {
      const k = keyOf(n);
      if (typeof n.latency === "number") tcpMap.set(k, n.latency);
    }

    const ok = list.filter((n) => n.verified === "ok").map((n) => {
      const tcp = tcpMap.has(keyOf(n)) ? tcpMap.get(keyOf(n)) : null;
      // 导出/排序用 TCP 延迟；保留 egressMs 备查
      const out = { ...n, egressMs: n.latency, tcpLatency: tcp };
      if (tcp !== null) out.latency = tcp;
      return out;
    });

    const byTcp = (a, b) => {
      const la = a.latency === undefined || a.latency === null ? Infinity : a.latency;
      const lb = b.latency === undefined || b.latency === null ? Infinity : b.latency;
      return la - lb;
    };
    ok.sort(byTcp);

    const pool = maxLat > 0
      ? ok.filter((n) => typeof n.tcpLatency === "number" && n.tcpLatency <= maxLat)
      : ok;

    const picked = [];
    const seen = new Set();
    const add = (n) => { const k = keyOf(n); if (seen.has(k)) return false; seen.add(k); picked.push(n); return true; };

    // 1) 新加坡保底：优先 TCP<=maxLat 的 SG，不够再从全部已验证 SG 里补
    const sgPicked = [];
    const sgSources = [
      ...ok.filter(isSg).filter((n) => maxLat <= 0 || (typeof n.tcpLatency === "number" && n.tcpLatency <= maxLat)),
      ...ok.filter(isSg),
    ];
    for (const n of sgSources) {
      if (sgPicked.length >= sgMin) break;
      if (add(n)) sgPicked.push(n);
    }

    // 2) 当轮 SG 不足：缓存兜底
    const cachePath = process.env.SG_CACHE;
    const ttlMs = (+process.env.SG_TTL_H) * 3600 * 1000;
    let cache = [];
    try { cache = JSON.parse(fs.readFileSync(cachePath, "utf8")); } catch { cache = []; }
    const now = Date.now();
    if (sgPicked.length < sgMin && sgMin > 0) {
      for (const c of cache) {
        if (!isSg(c)) continue;
        if (c.savedAt && now - c.savedAt > ttlMs) continue;
        const n = { ...c, verified: "ok" }; delete n.savedAt;
        if (typeof n.latency !== "number" && tcpMap.has(keyOf(n))) n.latency = tcpMap.get(keyOf(n));
        if (add(n)) sgPicked.push(n);
        if (sgPicked.length >= sgMin) break;
      }
    }

    // 3) 其余用 TCP 合格池补齐
    for (const n of pool) { if (picked.length >= limit) break; add(n); }

    const final = picked.slice(0, limit).sort(byTcp);
    fs.writeFileSync(p, JSON.stringify(final, null, 2));

    const freshSg = ok.filter(isSg).map((n) => ({ ...n, savedAt: now }));
    const keepKeys = new Set(freshSg.map(keyOf));
    const kept = cache.filter((c) => !keepKeys.has(keyOf(c)) && (!c.savedAt || now - c.savedAt <= ttlMs));
    const newCache = [...freshSg, ...kept].slice(0, 30);
    try { fs.writeFileSync(cachePath, JSON.stringify(newCache, null, 2)); } catch (e) { console.error("SG 缓存写入失败:", e.message); }

    const over = final.filter((n) => maxLat > 0 && typeof n.latency === "number" && n.latency > maxLat).length;
    console.log("kept", final.length, "nodes (limit", limit + ", sg", sgPicked.length + ", tcpMax", maxLat || "off" + ", overMax", over + ", cache", newCache.length + ")");
  '
fi

retry 3 15 node tools/kernel.mjs || log "kernel index failed, keeping previous data/kernel.json"

# 安装包镜像：版本没变时只发几个 API 请求就退出，不会真下载。
# 失败软处理，沿用上一份 data/clients.json，别让一次抽风打没下载区。
retry 2 20 node tools/clients.mjs || log "client mirror failed, keeping previous data/clients.json"

node tools/stamp.mjs
node tools/export.mjs

# 产物兜底校验：导出链路静默截断也要挡住
test -s index.html
test -s sub/all.txt
test -s sub/verified.txt
test -s clients/clash.yaml
if [ "$(grep -c . sub/verified.txt || true)" -lt 10 ]; then
  log "verified.txt has fewer than 10 nodes, refuse to publish"
  exit 1
fi

# 静态站点同步到 nginx 目录（GitHub Actions 停用期间由本站直接发布）
if [ -n "${DEPLOY_DIR:-}" ]; then
  mkdir -p "$DEPLOY_DIR"
  rsync -a --delete index.html "$DEPLOY_DIR"/
  rsync -a --delete assets qr sub clients "$DEPLOY_DIR"/
  # 安装包备份（大文件）：有 data/downloads 就同步；不 --delete，避免误删手工补的包
  if [ -d data/downloads ]; then
    mkdir -p "$DEPLOY_DIR/downloads"
    rsync -a data/downloads/ "$DEPLOY_DIR/downloads/"
  fi
  log "site synced to $DEPLOY_DIR"
fi

git add -A
if git diff --cached --quiet; then
  log "no changes"
else
  git -c user.name='github-actions[bot]' -c user.email='41898282+github-actions[bot]@users.noreply.github.com' \
    commit -q -m "chore: refresh nodes $(date -u '+%Y-%m-%d %H:%M UTC')"
  pushed=0
  for i in 1 2 3; do
    if git push -q origin HEAD:main; then
      log "pushed (attempt $i)"
      pushed=1
      break
    fi
    log "push failed (attempt $i), rebasing"
    if ! git pull --rebase --autostash -X theirs -q origin main; then
      git rebase --abort 2>/dev/null || true
    fi
    sleep $((i * 10))
  done
  [ "$pushed" -eq 1 ] || { log "push failed three times"; exit 1; }
fi

# 基线等数据真上线后再记；退化模式不记，免得把正常水位拉低
if [ "$MODE" = verified ]; then
  node tools/quality-gate.mjs --save
  git add data/baseline.json
  if git diff --cached --quiet; then
    log "baseline unchanged"
  else
    git -c user.name='github-actions[bot]' -c user.email='41898282+github-actions[bot]@users.noreply.github.com' \
      commit -q -m "chore: record verified baseline $(date -u '+%Y-%m-%d %H:%M UTC')"
    git push -q origin HEAD:main || log "baseline push failed, data already live"
  fi
fi

log "done"
