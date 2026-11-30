#!/usr/bin/env node
/**
 * test-status-close.mjs — 守住告警单的关闭判据
 *
 * 曾经只看「数据是否新鲜」就关单。update 刚失败时数据还是上一轮的、往往
 * 仍在 3.5 小时内，于是故障单一开出来就被下一分钟的看门狗关掉；若
 * self-heal 重跑也失败，之后 8 小时内没有任何未关闭的告警，人看不到。
 *
 * 正确判据：这张单开出之后必须有过一次成功发布（published.epoch 晚于
 * 单子的 createdAt）才允许关闭。这里用假的 gh 覆盖两个方向。
 */
import { mkdtemp, mkdir, writeFile, chmod, cp, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const run = promisify(execFile);

const work = await mkdtemp(join(tmpdir(), 'status-close-'));
try {
  await mkdir(join(work, 'tools'), { recursive: true });
  await mkdir(join(work, 'data'), { recursive: true });
  await mkdir(join(work, 'bin'), { recursive: true });
  await cp(join(ROOT, 'tools', 'status.mjs'), join(work, 'tools', 'status.mjs'));

  // 假 gh：记录调用，issue list 返回一个开着的老单，其余吞掉
  const gh = join(work, 'bin', 'gh');
  await writeFile(
    gh,
    `#!/usr/bin/env bash
echo "$@" >> "${work}/gh.log"
case "$1 $2" in
  "issue list") echo '{"number":7,"createdAt":"'$ISSUE_AT'"}' ;;
esac
`
  );
  await chmod(gh, 0o755);

  const publishAt = async (iso) => {
    const epoch = Math.floor(new Date(iso).getTime() / 1000);
    await writeFile(join(work, 'data', 'published.json'), JSON.stringify({ at: iso, epoch }));
  };

  const close = async (issueAt) => {
    await rm(join(work, 'gh.log'), { force: true });
    const { stdout } = await run(process.execPath, [join(work, 'tools', 'status.mjs'), '--issue', 'close'], {
      cwd: work,
      env: { ...process.env, PATH: `${work}/bin:${process.env.PATH}`, ISSUE_AT: issueAt, REPO: 'o/r' },
    });
    let log = '';
    try {
      log = await (await import('node:fs/promises')).readFile(join(work, 'gh.log'), 'utf8');
    } catch {}
    return { stdout, log };
  };

  const fail = [];
  const need = (ok, msg) => {
    if (!ok) fail.push(msg);
  };

  // 情形 1：单子开在最新发布之后 → 还没修好，不许关
  await publishAt('2026-11-30T20:00:00Z');
  let r = await close('2026-11-30T20:53:38Z');
  need(/暂不关闭/.test(r.stdout), '单子开在发布之后时应暂不关闭');
  need(!/issue close/.test(r.log), `不该调用 issue close，实际：${r.log.trim()}`);

  // 情形 2：开出后又有过一次成功发布 → 已恢复，关闭
  await publishAt('2026-11-30T21:30:00Z');
  r = await close('2026-11-30T20:53:38Z');
  need(/已关闭 #7/.test(r.stdout), '开出后有新发布时应关闭');
  need(/issue close/.test(r.log), '应调用 issue close');

  if (fail.length) {
    console.error('失败：');
    for (const f of fail) console.error('  - ' + f);
    process.exit(1);
  }
  console.log('告警关闭判据通过（开出后无新发布不关，有新发布才关）');
} finally {
  await rm(work, { recursive: true, force: true });
}
