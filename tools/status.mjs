#!/usr/bin/env node
/**
 * status.mjs — 线上数据的新鲜度与告警开关，给 stale-watchdog 用
 *
 * 读 data/published.json（由 stamp.mjs 在发布路径上写），输出年龄。
 * 阈值判定放在工作流里，这里只负责取数与 issue 的开合。
 *
 * 用法：
 *   node tools/status.mjs --json        机器可读：{at, ageSeconds, state}（state 为 never 表示从未发布）
 *   node tools/status.mjs --age         只输出年龄秒数（读不到时间戳时给 -1）
 *   node tools/status.mjs --should-run  该不该真跑一轮；输出 run/skip 及理由
 *                                       --event <事件名> --min-age <秒>
 *   node tools/status.mjs --issue open  开 issue；已有未关闭的则追加评论
 *   node tools/status.mjs --issue close 关闭未关闭的 issue（没有则静默）
 *
 * issue 一律打 refresh-failure 标签，和 update.yml 的失败告警共用同一套
 * 去重 / 自愈 / 巡检逻辑，避免同一件事开出两个 issue。
 */
import { readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LABEL = 'refresh-failure';
const REPO = process.env.REPO || '';
const args = process.argv.slice(2);

const gh = (argv) => execFileSync('gh', REPO ? [...argv, '--repo', REPO] : argv, { encoding: 'utf8' }).trim();
const ghQuiet = (argv) => {
  try {
    return gh(argv);
  } catch {
    return '';
  }
};

/** 读发布戳；读不到返回 null（表示从未成功发布过） */
async function published() {
  try {
    const j = JSON.parse(await readFile(join(ROOT, 'data', 'published.json'), 'utf8'));
    const epoch = Number(j.epoch) || Math.floor(new Date(j.at).getTime() / 1000);
    return Number.isFinite(epoch) && epoch > 0 ? { at: j.at, epoch } : null;
  } catch {
    return null;
  }
}

/** 当前未关闭的 refresh-failure issue；带 createdAt 以便判断是否真被修好 */
function openIssue() {
  const raw = ghQuiet([
    'issue', 'list', '--label', LABEL, '--state', 'open',
    '--json', 'number,createdAt', '--jq', '.[0] // empty',
  ]);
  if (!raw) return null;
  try {
    const j = JSON.parse(raw);
    return j.number ? { number: j.number, createdAt: j.createdAt } : null;
  } catch {
    return null;
  }
}

const p = await published();
const ageSeconds = p ? Math.floor(Date.now() / 1000) - p.epoch : -1;

if (args.includes('--age')) {
  console.log(ageSeconds);
  process.exit(0);
}

if (args.includes('--json')) {
  console.log(JSON.stringify({
    at: p?.at ?? null,
    ageSeconds,
    state: !p ? 'never' : 'ok',
  }));
  process.exit(0);
}

// 调度闸门：GitHub 的 cron 是尽力而为，实测每天只落 1~4 次。
// 靠「每小时多敲几次」提高命中率，再用这个闸门保证数据还新时立刻退出，
// 不会真的每小时跑一轮完整验证。
if (args.includes('--should-run')) {
  const flag = (name) => {
    const i = args.indexOf(name);
    return i >= 0 ? args[i + 1] : undefined;
  };
  const event = flag('--event') || '';
  const minAge = Number(flag('--min-age')) || 9000;

  // 手动触发永远跑：人按下去就是想立刻要新数据
  if (event !== 'schedule') {
    console.log(`run 事件为 ${event || '未知'}，非定时，直接跑`);
    process.exit(0);
  }
  // 从未发布过就别等，立刻跑
  if (!p) {
    console.log('run 从未成功发布过');
    process.exit(0);
  }
  if (ageSeconds < minAge) {
    console.log(`skip 数据仍新鲜（${ageSeconds}s < ${minAge}s）`);
    process.exit(0);
  }
  console.log(`run 数据已 ${ageSeconds}s，超过 ${minAge}s`);
  process.exit(0);
}

if (args.includes('--issue')) {
  const action = args[args.indexOf('--issue') + 1];

  if (action === 'close') {
    const issue = openIssue();
    if (!issue) {
      console.log('没有未关闭的告警 issue');
      process.exit(0);
    }

    // 关键：只看「数据是否新鲜」不够。update 刚失败时，数据还是上一轮的、
    // 往往仍在 3.5 小时内，按新鲜度会立刻把故障单关掉；若 self-heal 重跑
    // 也失败，之后 8 小时内就没有任何未关闭的告警了。
    // 正确判据是「这张单开出之后，有没有过一次成功发布」。
    const openedAt = Math.floor(new Date(issue.createdAt).getTime() / 1000);
    if (!p || p.epoch <= openedAt) {
      console.log(`#${issue.number} 开出后还没有成功发布，暂不关闭`);
      process.exit(0);
    }

    ghQuiet(['issue', 'comment', String(issue.number), '--body', '数据已恢复刷新，自动关闭。']);
    gh(['issue', 'close', String(issue.number)]);
    console.log(`已关闭 #${issue.number}`);
    process.exit(0);
  }

  if (action === 'open') {
    const reason = process.env.REASON || '数据长时间未更新';
    const minutes = ageSeconds >= 0 ? Math.floor(ageSeconds / 60) : null;
    const body = [
      '自动刷新疑似停摆，看门狗连续补跑仍未恢复。',
      '',
      `- 原因: ${reason}`,
      `- 最近一次发布: ${p ? `${p.at}（${minutes} 分钟前）` : '从未成功发布'}`,
      `- 运行: ${process.env.RUN_URL || '-'}`,
      `- 时间: ${new Date().toISOString()}`,
      '',
      '看门狗仍会每小时补跑一次；恢复后本 issue 自动关闭。',
    ].join('\n');

    ghQuiet(['label', 'create', LABEL, '--force', '--description', '自动刷新失败', '--color', 'B60205']);
    const existing = openIssue();
    if (existing) {
      ghQuiet(['issue', 'comment', String(existing.number), '--body', body]);
      console.log(`已在 #${existing.number} 追加告警`);
    } else {
      gh(['issue', 'create', '--title', `自动刷新停摆 ${new Date().toISOString().slice(0, 10)}`, '--label', LABEL, '--body', body]);
      console.log('已开新告警 issue');
    }
    process.exit(0);
  }
}

console.log(JSON.stringify({ at: p?.at ?? null, ageSeconds }, null, 2));
