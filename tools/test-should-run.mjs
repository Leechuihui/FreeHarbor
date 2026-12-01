#!/usr/bin/env node
/**
 * test-should-run.mjs — 守住调度闸门
 *
 * 背景：GitHub 的 cron 是尽力而为，实测每 3 小时一条的写法每天只落 1~4 次，
 * 最长空窗 8 小时以上。现在改成每小时敲两次拿机会，靠这个闸门保证数据
 * 还新时立刻退出，不白跑完整验证。
 *
 * 闸门判断错的两个方向都有代价：
 *   - 该跑时跳过 → 数据继续变旧，正是这次要修的问题
 *   - 该跳时跑 → 每小时一轮完整验证，白烧 runner
 *
 * 所以两个方向都断言，且用手动/推送触发确认它们不受阈值限制。
 */
import { mkdtemp, mkdir, writeFile, cp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const run = promisify(execFile);
const MIN_AGE = '9000';

const work = await mkdtemp(join(tmpdir(), 'should-run-'));
try {
  await mkdir(join(work, 'tools'), { recursive: true });
  await mkdir(join(work, 'data'), { recursive: true });
  await cp(join(ROOT, 'tools', 'status.mjs'), join(work, 'tools', 'status.mjs'));

  /** 把发布戳设成 age 秒之前；age<0 表示从来没有发布过 */
  const setAge = async (age) => {
    if (age < 0) {
      await rm(join(work, 'data', 'published.json'), { force: true });
      return;
    }
    const epoch = Math.floor(Date.now() / 1000) - age;
    await writeFile(
      join(work, 'data', 'published.json'),
      JSON.stringify({ at: new Date(epoch * 1000).toISOString(), epoch })
    );
  };

  const decide = async (event, age) => {
    await setAge(age);
    const { stdout } = await run(
      process.execPath,
      [join(work, 'tools', 'status.mjs'), '--should-run', '--event', event, '--min-age', MIN_AGE],
      { cwd: work }
    );
    return stdout.trim();
  };

  const fail = [];
  const need = (ok, msg) => {
    if (!ok) fail.push(msg);
  };

  // 定时触发：按年龄决定
  need(/^skip/.test(await decide('schedule', 60)), '数据新鲜时应跳过');
  need(/^run/.test(await decide('schedule', 10000)), '数据超过阈值时应跑');
  need(/^run/.test(await decide('schedule', -1)), '从未发布过时应跑，不能被当成新鲜');

  // 手动/推送：不看阈值，一律跑
  need(/^run/.test(await decide('workflow_dispatch', 60)), '手动触发应忽略新鲜度直接跑');
  need(/^run/.test(await decide('push', 60)), '推送触发应忽略新鲜度直接跑');

  if (fail.length) {
    console.error('失败：');
    for (const f of fail) console.error('  - ' + f);
    process.exit(1);
  }
  console.log('调度闸门通过（新鲜则跳、过期则跑、手动/推送不受限）');
} finally {
  await rm(work, { recursive: true, force: true });
}
