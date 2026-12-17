#!/usr/bin/env node
/**
 * test-vps-order.mjs — 守住 deploy/vps/update.sh 里几步的相对顺序
 *
 * Actions 停用后，VPS 脚本是唯一的发布路径，这些顺序改错了同样静默：
 *
 *   1. 令牌必须在调用 api.github.com 的步骤之前 source。晚一行就是匿名
 *      60 次/时，安装包镜像和内核索引会以 403 收场，然后被软处理吞掉。
 *   2. 安装包镜像必须在 export 之前——页面渲染的是它的结果，挪到后面
 *      渲染到的永远是上一轮那份 data/clients.json。
 *   3. 内核索引同理，且必须在质量闸门之后，闸门不过就别白花请求。
 *   4. 导出之后必须先做产物校验再同步/推送，空产物不该上线。
 *
 * 断言同样用行号比较，不跑脚本、不依赖执行环境。
 */
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const UPDATE = join(ROOT, 'deploy', 'vps', 'update.sh');
const INSTALL = join(ROOT, 'deploy', 'vps', 'install.sh');

const text = await readFile(UPDATE, 'utf8');
const lines = text.split('\n');

/** 某段文本首次出现的行号；找不到直接报错，免得改名后断言静默失效 */
function lineOf(needle) {
  const idx = lines.findIndex((l) => l.includes(needle));
  if (idx < 0) {
    console.error(`update.sh 里找不到「${needle}」，断言失效`);
    process.exit(1);
  }
  return idx;
}

const at = {
  token: lineOf('. "$ROOT/.gh-token"'),
  kernel: lineOf('node tools/kernel.mjs'),
  clients: lineOf('node tools/clients.mjs'),
  gate: lineOf('node tools/quality-gate.mjs'),
  limit: lineOf('.slice(0, limit)'),
  stamp: lineOf('node tools/stamp.mjs'),
  export: lineOf('node tools/export.mjs'),
  guard: lineOf('test -s index.html'),
  sync: lineOf('rsync -a --delete index.html'),
  push: lineOf('git push -q origin HEAD:main'),
};

const fail = [];
const need = (ok, msg) => {
  if (!ok) fail.push(msg);
};

need(at.token < at.kernel, '令牌必须在 kernel.mjs 之前 source，否则匿名配额一轮就跑干');
need(at.token < at.clients, '令牌必须在 clients.mjs 之前 source，否则镜像上传必 403');

// log() 必须定义在第一次调用之前。令牌自举就是早期调用点，晚定义时
// 未定义函数会返回 127，set -e 直接把整轮干掉——而这正好只发生在
// 缺令牌、最需要自举的那条路径上。
const logDef = lines.findIndex((l) => l.startsWith('log() {'));
const logUse = lines.findIndex((l) => /(^|[^\w-])log "/.test(l) && !l.startsWith('log()'));
need(logDef >= 0, 'update.sh 应有 log() 定义');
need(logDef < logUse, 'log() 必须定义在第一次调用之前，否则 set -e 中断整轮');

// 令牌文件可能还没落盘（install.sh 只在首次安装时跑，VPS 不会自动重跑它），
// 所以 update.sh 必须能从 origin 的 HTTPS 凭据里自举，否则升级上来的机器
// 永远只有匿名配额。自举也必须发生在 source 之前。
const tokens = lines.filter((l) => l.includes('.gh-token'));
need(tokens.length >= 2, 'update.sh 应同时支持读取已有令牌与从 origin 自举');
need(
  lines.some((l) => l.includes('git remote get-url origin')),
  'update.sh 应从 origin remote 自举令牌'
);
const bootstrapIdx = lines.findIndex((l) => l.includes('git remote get-url origin'));
need(bootstrapIdx < at.token, '令牌自举必须在 source 之前');
// 自举不能只认 origin 里内嵌的凭据：VPS 上 origin 常是裸 URL，
// 只认第 1 条会永远取空值 → 匿名撞 60/h 配额 → 客户端镜像每轮 401 静默失败。
need(
  lines.some((l) => l.includes('git credential fill')),
  '令牌自举必须回退到 git credential fill，否则裸 origin 下一轮令牌就空'
);
// 全站上限的截断必须排在闸门之后：闸门按 verified.json 的 ok 条数计，
// MIN_OK 默认 25，而 NODE_LIMIT 默认 20。先削后闸的话，非退化轮会
// 以「仅 20 条 < 25」被闸门卡死，只能靠验证降级成 degraded 才走得通。
need(at.gate < at.limit, '节点上限截断必须在质量闸门之后，否则闸门恒不通过');
need(
  (text.includes('.sort((a, b) =>') || text.includes('.sort(byTcp)')) && text.includes('la - lb'),
  '截断后必须按延迟升序排序，否则慢速的保底节点会污染榜首'
);
need(at.gate < at.kernel, '内核索引必须在质量闸门之后，闸门不过就别白花请求');
need(at.kernel < at.export, '内核索引必须在 export 之前，否则页面渲染的是上一轮数据');
need(at.clients < at.export, '安装包镜像必须在 export 之前，否则页面渲染的是上一轮数据');
need(at.clients < at.stamp, '安装包镜像必须在写发布戳之前');
need(at.export < at.guard, '产物校验必须在 export 之后，否则守的是上一轮产物');
need(at.guard < at.sync, '产物校验必须在同步站点之前');
need(at.guard < at.push, '产物校验必须在推送之前');

// 令牌文件本身：install.sh 必须落盘并收紧权限，否则密钥是世界里可读的
const install = await readFile(INSTALL, 'utf8');
need(install.includes('.gh-token'), 'install.sh 必须把令牌落盘，否则 cron 里读不到');
need(
  /chmod 600 "?\$ROOT\/\.gh-token"?/.test(install),
  'install.sh 必须 chmod 600 .gh-token'
);

// 密钥不能进版本库
const gitignore = await readFile(join(ROOT, '.gitignore'), 'utf8');
need(/^\.gh-token$/m.test(gitignore), '.gh-token 必须在 .gitignore 里');

// cron 按宿主时区解释，本机是 UTC：*/3 只有 00/03/06/… 点，没有 01/02 点。
// 照 UTC+8 的钟点排期或等人，会一直等一个永远不来的触发。
need(
  /CRON_LINE="17 \*\/3 \* \* \* \//.test(install),
  'cron 应保持 17 */3 的排期'
);
need(install.includes('cron 按宿主时区解释'), 'install.sh 必须注明 cron 按宿主时区解释');
// 覆盖值必须写进 cron 行：cron 不读 shell 配置，重装时漏写就退回代码默认值，
// NODE_LIMIT=20 配 GATE_MIN_OK=25 会让小规模探测轮每轮卡闸门。
need(
  /CRON_LINE=.*GATE_MIN_OK=10/.test(install),
  'cron 行必须带 GATE_MIN_OK 覆盖，否则闸门按 25 卡死 20 条的小池'
);
need(
  /CRON_LINE=.*GATE_MIN_RATIO=0\.05/.test(install),
  'cron 行必须带 GATE_MIN_RATIO 覆盖，否则跌幅阈值会把正常波动判成故障'
);
const vpsDoc = await readFile(join(ROOT, 'deploy', 'vps', 'README.md'), 'utf8');
need(
  vpsDoc.includes('cron reads the host time zone'),
  'deploy/vps/README.md 必须写明 cron 时区坑，否则会照本地钟点等空'
);

if (fail.length) {
  console.error('deploy/vps/update.sh 顺序不对：');
  for (const f of fail) console.error('  - ' + f);
  process.exit(1);
}

console.log('update.sh 步骤顺序通过（令牌 → 闸门 → 截断 → 索引 → 镜像 → 写戳 → 导出 → 校验 → 同步/推送）');
