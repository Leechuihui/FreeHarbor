#!/usr/bin/env node
/**
 * kernel.mjs — 把固定的 Xray-core 内核版本整理成站点自己的分发数据
 *
 * 本站的每个节点都是被 xray 内核真实拨号验证过的，内核版本因此不能漂：
 * latest 一换，新内核拒收的配置类别就变（曾整轮验证崩掉）。这里不追 latest，
 * 只认 update.yml 里锁死的那一个 tag，把它展开成
 *
 *   data/kernel.json   每平台 × 架构 → 官方包直链 + 该包的 SHA-256
 *
 * 校验值取自官方 release 的 .dgst 附件，逐条落地，页面让用户自己比对。
 * 全部失败时保留上一份 kernel.json：内核区是说明性内容，
 * 一次抖动不该把页面开天窗，更不该拖垮整轮发布。
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'data', 'kernel.json');
const TIMEOUT_MS = 20_000;
const CONCURRENCY = 6;

// 与 update.yml 的 Install xray 同一个 tag，两边由 test-export.mjs 对齐
export const DEFAULT_TAG = 'v26.11.9';
const OWNER = process.env.REPO_OWNER || 'Leechuihui';
const REPO = process.env.REPO_NAME || 'FreeHarbor';
const TAG = process.env.XRAY_TAG || DEFAULT_TAG;

const PLATFORMS = ['windows', 'win7', 'linux', 'macos', 'android', 'freebsd', 'openbsd'];
const ARCHES = [
  '64', '32', 'arm64-v8a', 'arm32-v7a', 'arm32-v6', 'arm32-v5',
  'loong64', 'riscv64', 'mips64le', 'mips64', 'mips32le', 'mips32',
  'ppc64le', 'ppc64', 's390x',
];

const releaseUrl = (name) => `https://github.com/XTLS/Xray-core/releases/download/${TAG}/${name}`;

// api.github.com 未认证只有 60 次/时，跑在 Actions 里就带上 token 换 5000 次。
// release 附件的 .dgst 走的是 github.com（不计额度），只有那一次 API 调用需要。
const HEADERS = {
  'User-Agent': `${OWNER}/${REPO} kernel-index`,
  Accept: 'application/vnd.github+json',
};
if (process.env.GITHUB_TOKEN) HEADERS.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

async function get(url, tries = 3) {
  for (let i = 1; i <= tries; i++) {
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(url, {
        signal: ac.signal,
        redirect: 'follow',
        headers: HEADERS,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } catch (e) {
      if (i === tries) throw e;
      await new Promise((r) => setTimeout(r, i * 1500));
    } finally {
      clearTimeout(timer);
    }
  }
}

/** .dgst 附件格式是每行「算法= 十六进制」，只取 SHA2-256 */
function sha256Of(dgst) {
  const m = /^SHA2-256=\s*([0-9a-f]{64})\s*$/im.exec(dgst);
  return m ? m[1].toLowerCase() : '';
}

async function mapLimit(items, limit, fn) {
  const out = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i], i);
    }
  });
  await Promise.all(workers);
  return out;
}

const fail = (msg) => {
  console.error(`::error::${msg}`);
  process.exit(1);
};

let release;
try {
  release = JSON.parse(await get(`https://api.github.com/repos/XTLS/Xray-core/releases/tags/${TAG}`));
} catch (e) {
  fail(`取不到 Xray ${TAG} 的 release：${e.message}`);
}

const byName = new Map((release.assets || []).map((a) => [a.name, a]));
const picked = [];
for (const pf of PLATFORMS) {
  for (const arch of ARCHES) {
    const name = `Xray-${pf}-${arch}.zip`;
    const asset = byName.get(name);
    if (asset) picked.push({ platform: pf, arch, name, size: asset.size });
  }
}

// 结构对不上就当失败：宁可留旧数据，也不发半张空表
if (picked.length < 20) fail(`Xray ${TAG} 只解析到 ${picked.length} 个平台包，结构可能变了`);

let bad = 0;
const assets = await mapLimit(picked, CONCURRENCY, async (a) => {
  try {
    const sha256 = sha256Of(await get(releaseUrl(a.name + '.dgst')));
    if (!sha256) throw new Error('dgst 里没有 SHA2-256');
    return { ...a, sha256, url: releaseUrl(a.name) };
  } catch (e) {
    bad++;
    console.error(`::warning::${a.name} 校验值缺失（${e.message}）`);
    return { ...a, sha256: '', url: releaseUrl(a.name) };
  }
});

const data = {
  tag: release.tag_name || TAG,
  published: release.published_at || '',
  at: new Date().toISOString(),
  source: release.html_url || `https://github.com/XTLS/Xray-core/releases/tag/${TAG}`,
  assets,
};

// 一个校验值都没有就整轮算失败：这种表发出去只能让用户「盲解压」，
// 不如沿用上一份。注意先判断再落盘，否则旧数据已经被冲掉了。
const sorted = assets.filter((a) => a.sha256).length;
if (!sorted) fail(`${assets.length} 个包一个 SHA-256 都没拿到，沿用上一份`);

await mkdir(join(ROOT, 'data'), { recursive: true });
await writeFile(OUT, JSON.stringify(data, null, 2) + '\n');
console.log(`kernel ${data.tag}: ${assets.length} 个平台包，${sorted} 条带 SHA-256，${bad} 条缺校验值`);
