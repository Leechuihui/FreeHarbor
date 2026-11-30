#!/usr/bin/env node
/**
 * status.mjs — 线上数据的新鲜度与告警开关，给 stale-watchdog 用
 *
 * 读 data/published.json（由 stamp.mjs 在发布路径上写），输出年龄。
 * 阈值判定放在工作流里，这里只负责取数与 issue 的开合。
 *
 * 用法：
 *   node tools/status.mjs --json        机器可读：{at, ageSeconds, ok, state}
 *   node tools/status.mjs --age         只输出年龄秒数（读不到时间戳时给 -1）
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

/** 当前未关闭的 refresh-failure issue 编号 */
function openIssue() {
  return ghQuiet([
    'issue', 'list', '--label', LABEL, '--state', 'open',
    '--json', 'number', '--jq', '.[0].number // empty',
  ]);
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

if (args.includes('--issue')) {
  const action = args[args.indexOf('--issue') + 1];

  if (action === 'close') {
    const num = openIssue();
    if (!num) {
      console.log('没有未关闭的告警 issue');
      process.exit(0);
    }
    ghQuiet(['issue', 'comment', String(num), '--body', '数据已恢复刷新，自动关闭。']);
    gh(['issue', 'close', String(num)]);
    console.log(`已关闭 #${num}`);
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
    const num = openIssue();
    if (num) {
      ghQuiet(['issue', 'comment', String(num), '--body', body]);
      console.log(`已在 #${num} 追加告警`);
    } else {
      gh(['issue', 'create', '--title', `自动刷新停摆 ${new Date().toISOString().slice(0, 10)}`, '--label', LABEL, '--body', body]);
      console.log('已开新告警 issue');
    }
    process.exit(0);
  }
}

console.log(JSON.stringify({ at: p?.at ?? null, ageSeconds }, null, 2));
