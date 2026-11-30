#!/usr/bin/env node
/**
 * stamp.mjs — 写 data/published.json，记录「本轮产物真正上线」的时刻
 *
 * 由 update.yml 在产物校验通过、提交之前调用，因此这个文件跟着产物进同一个
 * 提交：推送失败则提交作废，不会留下一个假的「刚刚发布」时间。
 *
 * 用途有两个，都依赖它必须只在上线路径上写：
 *   1. 页面上的新鲜度条（用户一眼看出机器人还活着）
 *   2. stale-watchdog 的判据（数据多久没更新 → 补跑 → 仍不行则升级成 issue）
 *
 * 不能拿 data/baseline.json 当判据：它是「已验证节点数的水位」，退化模式不记，
 * 而且 push 失败时也会被丢弃，语义和「发布时刻」不同。
 */
import { writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const now = new Date();

await writeFile(
  join(ROOT, 'data', 'published.json'),
  JSON.stringify({ at: now.toISOString(), epoch: Math.floor(now.getTime() / 1000) }) + '\n'
);
console.log(`发布戳已写入: ${now.toISOString()}`);
