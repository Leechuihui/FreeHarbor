#!/usr/bin/env node
/**
 * clients.mjs — 把客户端安装包镜像到本仓库的 release
 *
 * 上游（v2rayNG / v2rayN / Clash Verge Rev）的 release 在国内经常拉不动，
 * 所以这里挑出各平台的安装包，原样转存到本仓库自己的 release：
 *
 *   https://github.com/<owner>/<repo>/releases/tag/clients
 *
 * 只转存不改名、不重打包，逐条记下转存后的 SHA-256，页面让用户自己比对。
 * 版本不变就整段跳过（一轮十几秒），只有上游发新版才真的下载上传。
 *
 * 失败是软性的：某个 App 取不到就把上一份里该 App 的记录原样留下，
 * 一个上游抽风不该把整块下载区打没。全空时才写空表（页面整区隐藏）。
 */
import { mkdtemp, rm, readFile, writeFile, mkdir, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { createWriteStream } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { APPS, matchPicks } from './clients-pick.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'data', 'clients.json');
const run = promisify(execFile);

const OWNER = process.env.REPO_OWNER || 'Leechuihui';
const REPO = process.env.REPO_NAME || 'FreeHarbor';
const TAG = process.env.CLIENTS_TAG || 'clients';
const TOKEN = process.env.GITHUB_TOKEN || '';
const API = 'https://api.github.com';
const UPLOAD = 'https://uploads.github.com';
const TIMEOUT_MS = 30 * 60 * 1000;

// 只认这些包：正则锚定到文件名末尾，避免把 .sig / .dgst 或同名的
// fixed_webview2 变体顺手带进来。

export const PLATFORMS = ['android', 'windows', 'macos', 'linux'];

const auth = () => (TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {});
const headers = { 'User-Agent': `${OWNER}/${REPO} clients-mirror`, Accept: 'application/vnd.github+json', ...auth() };

/** 本仓库 release 上的直链。tag 与文件名都已在白名单里，不用再编码。 */
const oursUrl = (name) => `https://github.com/${OWNER}/${REPO}/releases/download/${TAG}/${name}`;

async function api(path, init = {}) {
  const res = await fetch(API + path, {
    ...init,
    headers: { ...headers, ...(init.headers || {}) },
    signal: AbortSignal.timeout(60_000),
  });
  const text = await res.text();
  let body = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = { raw: text };
  }
  return { ok: res.ok, status: res.status, body };
}

/** curl 下载/上传：几十上百 MB 的文件用 fetch 一把梭容易在内存里翻车 */
async function curl(args) {
  await run('curl', ['-fsSL', '--retry', '3', '--retry-delay', '5', '--max-time', String(TIMEOUT_MS / 1000), ...args], {
    maxBuffer: 4 * 1024 * 1024,
  });
}

async function sha256Of(file) {
  const h = createHash('sha256');
  const { createReadStream } = await import('node:fs');
  await new Promise((resolve, reject) => {
    createReadStream(file)
      .on('data', (c) => h.update(c))
      .on('end', resolve)
      .on('error', reject);
  });
  return h.digest('hex');
}

/** 确保镜像 release 存在，返回它的 assets 列表 */
async function ensureRelease() {
  const got = await api(`/repos/${OWNER}/${REPO}/releases/tags/${TAG}`);
  if (got.ok) return { id: got.body.id, assets: got.body.assets || [], url: got.body.html_url, body: got.body };
  if (got.status !== 404) throw new Error(`取 release 失败：HTTP ${got.status}`);

  const made = await api(`/repos/${OWNER}/${REPO}/releases`, {
    method: 'POST',
    body: JSON.stringify({
      tag_name: TAG,
      name: '客户端安装包（官方原包镜像）',
      body: '各客户端官方 release 的原始安装包转存，逐条附 SHA-256。上游在国内经常拉不动，这里只做镜像，不改名、不重打包。',
      draft: false,
      prerelease: false,
      make_latest: 'true',
    }),
  });
  if (!made.ok) throw new Error(`建 release 失败：HTTP ${made.status} ${JSON.stringify(made.body).slice(0, 200)}`);
  return { id: made.body.id, assets: [], url: made.body.html_url, body: made.body };
}

async function uploadAsset(release, file, name) {
  await run(
    'curl',
    [
      '-fsSL', '--retry', '3', '--retry-delay', '5', '--max-time', String(TIMEOUT_MS / 1000),
      '-X', 'POST',
      '-H', `Authorization: Bearer ${TOKEN}`,
      '-H', 'Content-Type: application/octet-stream',
      '--data-binary', `@${file}`,
      `${UPLOAD}/repos/${OWNER}/${REPO}/releases/${release.id}/assets?name=${encodeURIComponent(name)}`,
    ],
    { maxBuffer: 4 * 1024 * 1024 }
  );
}

async function deleteAsset(id) {
  await api(`/repos/${OWNER}/${REPO}/releases/assets/${id}`, { method: 'DELETE' });
}


let prev = { apps: [] };
try {
  prev = JSON.parse(await readFile(OUT, 'utf8'));
} catch {
  /* 首次运行没有旧表 */
}
if (!Array.isArray(prev.apps)) prev.apps = [];
const prevByName = new Map(prev.apps.flatMap((a) => (a.assets || []).map((s) => [s.name, s])));

const release = await ensureRelease();
const have = new Map(release.assets.map((a) => [a.name, a]));

const work = await mkdtemp(join(tmpdir(), 'clients-'));
const apps = [];
const wanted = new Set();
let downloaded = 0;
let reused = 0;

try {
  for (const app of APPS) {
    let upstream;
    try {
      const got = await api(`/repos/${app.repo}/releases/latest`);
      if (!got.ok) throw new Error(`HTTP ${got.status}`);
      upstream = got.body;
    } catch (e) {
      const kept = prev.apps.find((a) => a.id === app.id);
      if (kept) {
        apps.push(kept);
        for (const s of kept.assets || []) wanted.add(s.name);
        console.error(`::warning::${app.id} 取不到上游 release（${e.message}），沿用上一份`);
      } else {
        console.error(`::warning::${app.id} 取不到上游 release（${e.message}），跳过`);
      }
      continue;
    }

    const assets = [];
    const matched = matchPicks(app, (upstream.assets || []).map((a) => a.name));
    const missing = app.pick.filter((r) => !matched.some((m) => m.rule === r));
    for (const rule of missing) {
      console.error(`::warning::${app.id} ${upstream.tag_name} 里没有匹配 ${rule.re} 的包`);
    }
    for (const { rule, hit: hitName } of matched) {
      const hit = upstream.assets.find((a) => a.name === hitName);
      wanted.add(hit.name);

      // 同版本同大小且本仓库已有：不重复下载上传
      const old = prevByName.get(hit.name);
      const there = have.get(hit.name);
      if (old && old.sha256 && there && there.size === hit.size && old.size === hit.size) {
        assets.push(old);
        reused++;
        continue;
      }

      const tmp = join(work, hit.name);
      try {
        await curl(['-o', tmp, hit.browser_download_url]);
        const { size } = await stat(tmp);
        if (!size) throw new Error('下载到空文件');
        if (hit.size && size !== hit.size) throw new Error(`体积不符：${size} != ${hit.size}`);
        const sha256 = await sha256Of(tmp);
        if (there) await deleteAsset(there.id);
        await uploadAsset(release, tmp, hit.name);
        assets.push({
          app: app.label,
          platform: rule.platform,
          arch: rule.arch,
          name: hit.name,
          size,
          sha256,
          url: oursUrl(hit.name),
          origin: hit.browser_download_url,
        });
        downloaded++;
        console.log(`已镜像 ${hit.name}（${(size / 1048576).toFixed(1)} MB）`);
      } catch (e) {
        console.error(`::warning::${hit.name} 镜像失败（${e.message}）`);
        if (old) assets.push(old);
      } finally {
        await rm(tmp, { force: true });
      }
    }

    if (!assets.length) {
      const kept = prev.apps.find((a) => a.id === app.id);
      if (kept) {
        apps.push(kept);
        for (const s of kept.assets || []) wanted.add(s.name);
        continue;
      }
    }
    apps.push({
      id: app.id,
      label: app.label,
      version: String(upstream.tag_name || '').replace(/^v/, ''),
      upstream: upstream.html_url || `https://github.com/${app.repo}/releases`,
      assets,
    });
  }

  // 清掉旧版本留下的包，免得 release 越攒越大、旧漏洞包还挂在上面能下
  for (const [name, asset] of have) {
    if (wanted.has(name)) continue;
    await deleteAsset(asset.id);
    console.log(`删除过期包 ${name}`);
  }

  const total = apps.reduce((n, a) => n + (a.assets || []).length, 0);
  const data = {
    at: new Date().toISOString(),
    release: `https://github.com/${OWNER}/${REPO}/releases/tag/${TAG}`,
    total,
    apps,
  };
  await mkdir(join(ROOT, 'data'), { recursive: true });
  await writeFile(OUT, JSON.stringify(data, null, 2) + '\n');
  console.log(`安装包 ${total} 个（新镜像 ${downloaded}，沿用 ${reused}），${apps.length} 个 App`);
  if (!total) {
    console.error('::warning::一个安装包都没有，页面下载区会隐藏');
  }
} finally {
  await rm(work, { recursive: true, force: true });
}
