#!/usr/bin/env bash
# 在自有 VPS 上安装 FreeHarbor 的刷新管线（一次性执行）。
# 前提：git / curl / unzip / node >= 22 / flock 已就绪；
# 二选一：GITHUB_TOKEN=... 走 HTTPS，或事先配好可写 deploy key。
set -euo pipefail

ROOT=${ROOT:-/opt/freeharbor}
REPO=${REPO:-git@github.com:Leechuihui/FreeHarbor.git}
XRAY_TAG=${XRAY_TAG:-v26.11.9}

command -v node >/dev/null || { echo "node >= 22 required"; exit 1; }
node -e "if (+process.versions.node.split('.')[0] < 22) process.exit(1)" || { echo "node too old"; exit 1; }

if [ -n "${GITHUB_TOKEN:-}" ]; then
  # 个人账号被风控时 deploy key 可能被拒，退回 HTTPS + token
  REPO="https://github.com/Leechuihui/FreeHarbor.git"
  git config --global credential.helper store
  printf 'https://x-access-token:%s@github.com\n' "$GITHUB_TOKEN" > /root/.git-credentials
  chmod 600 /root/.git-credentials
else
  git config --global url."git@github.com:Leechuihui/FreeHarbor.git".insteadOf "$REPO" 2>/dev/null || true
fi

if [ ! -d "$ROOT/.git" ]; then
  echo "cloning into $ROOT"
  git clone "$REPO" "$ROOT"
fi

cd "$ROOT"
git remote set-url origin "$REPO"
git pull --rebase --autostash -q origin main || true

mkdir -p .bin
if [ ! -x .bin/xray ]; then
  curl -fsSL --retry 3 "https://github.com/XTLS/Xray-core/releases/download/${XRAY_TAG}/Xray-linux-64.zip" -o /tmp/xray.zip
  unzip -o /tmp/xray.zip xray -d .bin
  chmod +x .bin/xray
fi

npm ci --no-audit --no-fund  # 含 devDeps：VPS 上要跑 npm test 替代 CI
chmod +x deploy/vps/update.sh deploy/vps/test.sh

# cron 不继承当前 shell 的环境变量，令牌必须单独落盘给 update.sh 读：
# clients.mjs 的镜像上传和 kernel.mjs 的索引都走 api.github.com，
# 未认证只有 60 次/时，一轮就跑干，安装包区会静默冻在旧数据上。
if [ -n "${GITHUB_TOKEN:-}" ]; then
  printf 'GITHUB_TOKEN=%s\n' "$GITHUB_TOKEN" > "$ROOT/.gh-token"
  chmod 600 "$ROOT/.gh-token"
  echo "token written to $ROOT/.gh-token (mode 600)"
fi

touch /var/log/freeharbor.log
# cron 按宿主时区解释：本机是 UTC，所以 每小时 :17 触发（宿主时区 UTC），
# 触发点是 03:17 UTC，没有 01:17 或 02:17。照 UTC+8 的钟点等会一直等空。
# 覆盖值必须写进 cron 行本身：cron 不读 shell 配置，写在这里才会生效；
# 重跑 install.sh 会整行重写，漏写就退回代码默认值（NODE_LIMIT=20 却按
# GATE_MIN_OK=25 卡闸门，小规模探测轮必挂）。
CRON_LINE="17 * * * * /usr/bin/flock -n $ROOT/.cron.lock env JITTER=240 PROBE_LIMIT=800 VERIFY_CONCURRENCY=5 NODE_LIMIT=40 MAX_LATENCY_MS=30 VERIFY_TIMEOUT_MS=10000 SG_MIN=8 GATE_MIN_RATIO=0.05 GATE_MIN_OK=10 DEPLOY_DIR=/var/www/blog/freeharbor PAGES_URL=https://blog.bgcbuilding.com/freeharbor/ $ROOT/deploy/vps/update.sh >> /var/log/freeharbor.log 2>&1"
( crontab -l 2>/dev/null \
    | grep -v 'freeharbor/deploy/vps/update.sh' \
    | grep -v 'freeharbor/deploy/vps/test.sh' || true
  echo "$CRON_LINE"
  echo "43 */6 * * * /usr/bin/flock -n $ROOT/.cron-test.lock $ROOT/deploy/vps/test.sh >> /var/log/freeharbor-test.log 2>&1"
) | crontab -

echo "installed. cron entry:"
crontab -l | grep freeharbor
echo "manual test: $ROOT/deploy/vps/update.sh"
