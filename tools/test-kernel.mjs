#!/usr/bin/env node
/**
 * test-kernel.mjs — kernel.mjs 的契约测试
 *
 * kernel.mjs 会真的打 api.github.com 和 release 附件，所以这里把 tools/ 拷进
 * 临时目录、在子进程里塞一个假 fetch，只测逻辑不测网。
 *
 * 守三件事：
 *   1. 分发 tag 必须和 update.yml 里装内核用的 tag 一致。两边漂了，页面让人
 *      下载的是一版、CI 验证用的是另一版，校验值全对也没意义。
 *   2. .dgst 里只取 SHA2-256，别的算法行不能混进来；拿不到的包标空、不编造。
 *   3. 整体失败（API 挂了 / 结构变了）时以非零退出，调用方才知道该沿用旧数据；
 *      且失败时不得把已存在的 kernel.json 改成半张表。
 */
import { mkdtemp, mkdir, cp, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const run = promisify(execFile);

const fail = [];
const check = (ok, msg) => {
  if (!ok) fail.push(msg);
};

// ---- 1. tag 对齐：静态检查，不依赖网络 ----
const workflow = await readFile(join(ROOT, '.github', 'workflows', 'update.yml'), 'utf8');
const pinned = [...workflow.matchAll(/Xray-core\/releases\/download\/(v[\d.]+)\//g)].map((m) => m[1]);
const kernelSrc = await readFile(join(ROOT, 'tools', 'kernel.mjs'), 'utf8');
const declared = /DEFAULT_TAG = '([^']+)'/.exec(kernelSrc)?.[1];
check(pinned.length > 0, 'update.yml 里找不到锁定的 xray 版本');
check(new Set(pinned).size === 1, `update.yml 里锁了不止一个 xray 版本：${pinned.join(',')}`);
check(declared === pinned[0], `kernel.mjs 的 DEFAULT_TAG=${declared} 与工作流锁定的 ${pinned[0]} 不一致`);

// ---- 2/3. 行为：假 fetch ----
const work = await mkdtemp(join(tmpdir(), 'kernel-test-'));
// 夹具按真实平台 × 架构铺满，越过「不足 20 个即视为结构变了」的阈值
const MATRIX = [];
for (const pf of ['windows', 'linux', 'macos', 'android', 'freebsd']) {
  for (const arch of ['64', '32', 'arm64-v8a', 'arm32-v7a']) {
    MATRIX.push({ name: `Xray-${pf}-${arch}.zip`, size: 1000 + MATRIX.length });
  }
}
const MISSING_SUM = 'Xray-macos-arm64-v8a.zip';

const drive = (mode) => `
globalThis.fetch = async (url) => {
  const u = String(url);
  if (${JSON.stringify(mode)} === 'boom') throw new Error('network down');
  if (u.includes('/releases/tags/')) {
    return { ok: true, text: async () => JSON.stringify({
      tag_name: 'v0.0.1-test',
      published_at: '2026-01-02T03:04:05Z',
      html_url: 'https://example.test/rel',
      assets: [
        ${MATRIX.map((a) => `{ name: ${JSON.stringify(a.name)}, size: ${a.size} }`).join(',\n        ')},
        { name: 'Xray-random.txt', size: 1 },
      ],
    }) };
  }
  if (u.endsWith('.dgst')) {
    const base = u.split('/').pop().replace(/\\.dgst$/, '');
    if (base === ${JSON.stringify(MISSING_SUM)}) return { ok: false, status: 404, text: async () => '' };
    // 每个包的校验值各不相同，串包会被下面的逐包断言抓到
    const sum = Buffer.from(base).toString('hex').padEnd(64, '0').slice(0, 64);
    return { ok: true, text: async () => 'MD5= irrel\\nSHA2-256= ' + sum + '\\nSHA2-512= nope\\n' };
  }
  return { ok: true, text: async () => '' };
};
await import(process.argv[2]);
`;

try {
  await cp(join(ROOT, 'tools'), join(work, 'tools'), { recursive: true });
  await mkdir(join(work, 'data'), { recursive: true });
  await writeFile(join(work, 'drive.mjs'), drive('ok'));

  await run(process.execPath, [join(work, 'drive.mjs'), join(work, 'tools', 'kernel.mjs')], { cwd: work });
  const data = JSON.parse(await readFile(join(work, 'data', 'kernel.json'), 'utf8'));

  check(data.assets.length === MATRIX.length, `只应收平台 zip，实际 ${data.assets.length} 个`);
  check(data.assets.every((a) => a.sha256 === '' || /^[0-9a-f]{64}$/.test(a.sha256)), '校验值要么是 64 位小写 SHA-256，要么留空');
  check(!JSON.stringify(data).includes('irrel'), 'MD5 行不该混进校验值');
  check(data.assets.every((a) => a.url.startsWith('https://github.com/XTLS/Xray-core/releases/download/')), '直链应指向官方 release');
  check(data.tag === 'v0.0.1-test', 'tag 应原样记录，便于页面展示与追溯');

  // 逐包对账：校验值必须来自它自己那份 .dgst，不能串到别的包上
  let mismatched = 0;
  for (const a of data.assets) {
    const want = Buffer.from(a.name).toString('hex').padEnd(64, '0').slice(0, 64);
    if (a.sha256 && a.sha256 !== want) mismatched++;
  }
  check(mismatched === 0, `${mismatched} 个包的校验值与自身 .dgst 不符`);

  // 单个 .dgst 拿不到：该包标空继续走，整轮不算失败
  const missing = data.assets.find((a) => a.name === MISSING_SUM);
  check(!!missing, '缺校验值的包也要留在列表里');
  check(missing && missing.sha256 === '', '拿不到 .dgst 时校验值应留空，不编造');
  check(data.assets.filter((a) => a.sha256).length === MATRIX.length - 1, '只有那一个缺校验值的包该空着');

  // 整体失败：非零退出，且不能把已有文件冲成半张表
  const before = await readFile(join(work, 'data', 'kernel.json'), 'utf8');
  await writeFile(join(work, 'drive.mjs'), drive('boom'));
  let code = 0;
  try {
    await run(process.execPath, [join(work, 'drive.mjs'), join(work, 'tools', 'kernel.mjs')], { cwd: work });
  } catch (e) {
    code = e.code;
  }
  check(code !== 0, '取不到 release 时必须以非零退出');
  check((await readFile(join(work, 'data', 'kernel.json'), 'utf8')) === before, '失败时不该改动已有 kernel.json');

  if (fail.length) {
    console.error('失败：');
    for (const f of fail) console.error('  - ' + f);
    process.exit(1);
  }
  console.log('kernel 测试通过（tag 与工作流一致，校验值只取 SHA2-256，失败不覆盖旧数据）');
} finally {
  await rm(work, { recursive: true, force: true });
}
