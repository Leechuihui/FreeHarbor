#!/usr/bin/env node
/**
 * test-workflow-order.mjs — 守住 update.yml 里几步的相对顺序
 *
 * 这些顺序不是风格问题，改错了不会报错，只会静默地出错：
 *
 *   1. 写发布戳必须在 export 之前。页面在 export 时把戳渲染进 HTML，
 *      写晚了页面就永远显示上一轮的时间，新鲜度条恒定落后一轮。
 *   2. 写发布戳必须在验证之后（Quality gate / Verify egress）。放前面的话，
 *      本轮验不过也能留下一个「刚刚发布」的假时间。
 *   3. 产物校验必须在提交之前，否则空产物也会被推上线。
 *   4. 内核索引必须在 export 之前——页面和 README 都要把它的结果渲染进去，
 *      挪到后面渲染到的就是上一轮那份。
 *
 * 断言用「步骤在文件里出现的行号」比较，够用且不依赖 YAML 解析顺序。
 */
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const FILE = join(ROOT, '.github', 'workflows', 'update.yml');

const text = await readFile(FILE, 'utf8');

/** 某一步 name 首次出现的行号；找不到就报错，免得步骤改名后断言静默失效 */
function lineOf(name) {
  const idx = text.split('\n').findIndex((l) => l.trim() === `- name: ${name}`);
  if (idx < 0) {
    console.error(`找不到步骤「${name}」，断言失效`);
    process.exit(1);
  }
  return idx;
}

const at = {
  verify: lineOf('Verify egress'),
  gate: lineOf('Quality gate'),
  kernel: lineOf('Index kernel'),
  mirror: lineOf('Mirror clients'),
  stamp: lineOf('Stamp publish time'),
  export: lineOf('Export'),
  check: lineOf('Verify artifacts'),
  commit: lineOf('Commit and push'),
};

const fail = [];
const need = (ok, msg) => {
  if (!ok) fail.push(msg);
};

need(at.stamp < at.export, '写发布戳必须在 export 之前，否则页面永远显示上一轮时间');
need(at.gate < at.stamp, '写发布戳必须在质量闸门之后，否则验不过也会留下假时间');
need(at.verify < at.stamp, '写发布戳必须在出网验证之后');
need(at.gate < at.kernel, '内核索引必须在质量闸门之后，闸门不过就别白花请求');
need(at.kernel < at.export, '内核索引必须在 export 之前，否则页面渲染的是上一轮数据');
need(at.mirror < at.export, '安装包镜像必须在 export 之前，否则页面渲染的是上一轮数据');
need(at.kernel < at.stamp, '内核索引必须在写发布戳之前');
need(at.export < at.check, '产物校验必须在 export 之后');
need(at.check < at.commit, '产物校验必须在提交之前');

if (fail.length) {
  console.error('update.yml 步骤顺序不对：');
  for (const f of fail) console.error('  - ' + f);
  process.exit(1);
}

console.log('update.yml 步骤顺序通过（验证 → 闸门 → 写戳 → 导出 → 校验 → 提交）');
