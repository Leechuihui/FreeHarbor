#!/usr/bin/env node
/**
 * test-deploy-chain.mjs — 守住「产物上线 → 部署页面」这条链路
 *
 * 连踩两个坑，且都是静默的：
 *
 * 1) chain.yml 的 dispatch_update 里
 *
 *        gh workflow run update.yml ... || return 1
 *
 *    的 stdout 没被引走。gh 自己会往 stdout 打印运行 URL，于是
 *    `rid=$(dispatch_update)` 拿到「URL + 换行 + id」两行；后面
 *    `gh run view "$rid"` 拼出带上 %0A 的路径，每次 404，被
 *    `2>/dev/null || echo unknown:none` 吞掉 → wait_run 空转满 40 分钟报
 *    timeout:none → 落进「update 未成功」分支 → 永远不派发 pages。
 *    证据：run 47626446120 日志 10:23:58 打印两行 id、11:04:34 报
 *    timeout:none，而那一轮 update（47638227641）实际 11 分钟就 success。
 *
 * 2) 就算派发修好了，部署挂在 workflow_run 上也不可靠：GitHub 防递归，
 *    用 GITHUB_TOKEN 派发出来的 update 跑完不触发下游 workflow_run，
 *    于是 cron / 看门狗 / self-heal 触发的 update 全都漏部署。
 *    现在部署归 update.yml 自己的 deploy job，对所有触发源生效。
 *
 * 所以这里不看注释、不看 diff：抠出真脚本，配一个会打印 URL、会像真 gh
 * 那样对脏 id 回 404 的假 gh，实跑一遍。
 */
import { mkdtemp, mkdir, writeFile, chmod, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const run = promisify(execFile);

const CHAIN = process.env.CHAIN_FILE || join(ROOT, '.github', 'workflows', 'chain.yml');
const UPDATE = process.env.UPDATE_FILE || join(ROOT, '.github', 'workflows', 'update.yml');

/** 取某个 name 步骤下的 run: | 脚本体，按 indent 去缩进 */
function extractRunScript(yaml, nameNeedle, indent) {
  const lines = yaml.split('\n');
  const step = lines.findIndex((l) => l.includes(nameNeedle));
  if (step < 0) throw new Error(`找不到步骤「${nameNeedle}」，断言失效`);
  const start = lines.findIndex((l, i) => i > step && l.trim() === 'run: |');
  if (start < 0) throw new Error(`「${nameNeedle}」下没有 run: | 脚本块，断言失效`);

  const body = [];
  for (const l of lines.slice(start + 1)) {
    if (l === '' || l.startsWith(' '.repeat(indent))) body.push(l);
    else break;
  }
  return body.map((l) => (l === '' ? '' : l.slice(indent))).join('\n');
}

/** 只保留 chain 循环之前的定义部分（BUDGET/TARGET 和函数都在循环前） */
function cutBeforeLoop(lines) {
  const idx = lines.findIndex((l) => l.trim() === 'while true; do');
  if (idx < 0) throw new Error('chain.yml 里找不到 while 循环，断言失效');
  return lines.slice(0, idx).join('\n');
}

const fail = [];
const need = (ok, msg) => {
  if (!ok) fail.push(msg);
};

const chainYaml = await readFile(CHAIN, 'utf8');
const updateYaml = await readFile(UPDATE, 'utf8');

// ---- 静态断言 ----
const dispatchLine = chainYaml.split('\n').find((l) => l.trim().startsWith('gh workflow run update.yml'));
need(!!dispatchLine, 'chain.yml 里找不到 gh workflow run update.yml');
need(
  !!dispatchLine && dispatchLine.trim().endsWith('>&2 || return 1'),
  '派发 update 必须 >&2，否则运行 URL 会混进 rid'
);
need(!/deploy_pages/.test(chainYaml), 'chain.yml 不该再自己部署 pages，部署归 update.yml 的 deploy job');
need(/\n {2}deploy:/.test(updateYaml), 'update.yml 必须有 deploy job 负责部署');
need(!/\n {2}workflow_run:/.test(await readFile(join(ROOT, '.github', 'workflows', 'pages.yml'), 'utf8')), 'pages.yml 不该再挂 workflow_run 触发（防递归下不可靠）');

// 内核数据缺了整区会隐藏、不算错；但只要它还在提交里，就必须是能解析的完整 JSON，
// 半张表会让页面渲染出空 tab。这里把守卫抠出来实跑三种情况。
// 内核与安装包两块在脚本末尾且连续，从内核那条 if 起整段截取：
// 只按关键字逐行筛会把内层 if 的正文滤掉，留下空 if；直接整段拿也省得跟踪嵌套。
const guardAll = extractRunScript(updateYaml, 'Verify artifacts', 10);
const guardLines = guardAll.split('\n');
const guardStart = guardLines.findIndex((l) => /\[ -s data\/kernel\.json \]/.test(l));
if (guardStart < 0) throw new Error('产物校验里找不到 kernel.json 守卫，断言失效');
const guard = guardLines.slice(guardStart).join('\n');
need(/\[ -s data\/clients\.json \]/.test(guard), '产物校验必须校验 data/clients.json，且先判存在');
need(/JSON\.parse/.test(guard), '产物校验必须校验 data/kernel.json 的 JSON 合法性');
need(/\[ -s data\/kernel\.json \]/.test(guard), '守卫要先用 -s 判存在，缺失时不能报错');
need(/JSON\.parse/.test(guard.split('clients.json')[1] || ''), '产物校验必须校验 data/clients.json 的 JSON 合法性');
need(guard.trim().length > 0, '抠出的内核守卫脚本为空');

const kernWork = await mkdtemp(join(tmpdir(), 'kernel-guard-'));
try {
  await mkdir(join(kernWork, 'data'), { recursive: true });
  const guardPath = join(kernWork, 'guard.sh');
  await writeFile(guardPath, guard);
  const bashRun = () => run('bash', [guardPath], { cwd: kernWork }).then(() => 0, (e) => e.code);

  await writeFile(join(kernWork, 'data', 'kernel.json'), '{"assets":[]}');
  need((await bashRun()) === 0, '合法 kernel.json 应通过产物校验');
  await writeFile(join(kernWork, 'data', 'kernel.json'), '{"assets":');
  need((await bashRun()) !== 0, '半截 kernel.json 必须被产物校验拦下');
  await rm(join(kernWork, 'data', 'kernel.json'));
  need((await bashRun()) === 0, '缺少 kernel.json 时产物校验应放行');

  // 安装包表同理，且直链必须是本站 release（上游直链在国内拉不动，回归了就没意义）
  const goodClients = JSON.stringify({ apps: [{ assets: [{ url: 'https://github.com/o/r/releases/download/clients/x.apk' }] }] });
  await writeFile(join(kernWork, 'data', 'clients.json'), goodClients);
  need((await bashRun()) === 0, '合法 clients.json 应通过产物校验');
  await writeFile(join(kernWork, 'data', 'clients.json'), '{"apps":');
  need((await bashRun()) !== 0, '半截 clients.json 必须被产物校验拦下');
  await writeFile(join(kernWork, 'data', 'clients.json'), '{"url":"https://upstream.test/x.apk"}');
  need((await bashRun()) !== 0, '直链指向上游而非本站 release 时必须拦下');
  await rm(join(kernWork, 'data', 'clients.json'));
  need((await bashRun()) === 0, '缺少 clients.json 时产物校验应放行');
} finally {
  await rm(kernWork, { recursive: true, force: true });
}

const work = await mkdtemp(join(tmpdir(), 'deploy-chain-'));
try {
  await mkdir(join(work, 'bin'), { recursive: true });

  // 假 gh：照真 gh 的行为——workflow run 会往 stdout 打印运行 URL，
  // run view 收到含换行/URL 的脏 id 会回 404。
  const gh = join(work, 'bin', 'gh');
  await writeFile(
    gh,
    `#!/usr/bin/env bash
case "$1 $2" in
  "workflow run") echo "https://github.com/o/r/actions/runs/424242" ;;
  "run list")    echo 424242 ;;
  "run view")
    case "$3" in
      ''|*[!0-9]*) echo "failed to get run: HTTP 404: Not Found" >&2; exit 1 ;;
      *)           echo "completed:success" ;;
    esac ;;
  *)             echo "unexpected gh $*" >&2; exit 1 ;;
esac
`
  );
  await chmod(gh, 0o755);

  // 容错：某条断言炸掉（旧版没有 deploy job 等）也要继续，一次报全。
  const shell = async (file, body) => {
    const prelude = 'set -u\nsleep() { :; }\n'; // sleep 换空操作，否则旧版要空转 40 分钟
    try {
      const { stdout, stderr } = await run('bash', ['-c', `${prelude}source "${file}"\n${body}`], {
        cwd: work,
        env: { ...process.env, PATH: `${work}/bin:${process.env.PATH}`, REPO: 'o/r', TARGET_INPUT: '' },
      });
      return { stdout, stderr, code: 0 };
    } catch (e) {
      return { stdout: e.stdout ?? '', stderr: e.stderr ?? '', code: e.code ?? 1 };
    }
  };

  // ---- 1) chain：rid 必须纯数字、单行（旧版这里就是 bug）----
  const chainLib = join(work, 'chain-lib.sh');
  await writeFile(chainLib, cutBeforeLoop(extractRunScript(chainYaml, 'Drive update on a 3-hour cadence', 10).split('\n')));

  const { stdout: rid } = await shell(chainLib, 'dispatch_update');
  const clean = rid.trim();
  need(/^\d+$/.test(clean), `dispatch_update 必须只输出纯数字 id，实际是 ${JSON.stringify(clean)}`);
  need(!clean.includes('\n'), 'dispatch_update 输出不能带换行');

  // ---- 2) chain：拿这个 id 必须能出结论；脏 id 也要自愈 ----
  const { stdout: result } = await shell(chainLib, `wait_run '${clean}'`);
  need(result.trim() === 'completed:success', `wait_run 应返回 completed:success，实际 ${JSON.stringify(result.trim())}`);

  const { stdout: healed } = await shell(
    chainLib,
    `wait_run 'https://github.com/o/r/actions/runs/424242
424242'`
  );
  need(healed.trim() === 'completed:success', `wait_run 应能剥掉 URL/换行，实际 ${JSON.stringify(healed.trim())}`);

  // ---- 3) update：deploy job 必须真的部署成功 ----
  // 旧版本整个 job 都不存在，抠不出来时别抛栈炸掉，记一条失败继续跑。
  let deployBody = null;
  try {
    deployBody = extractRunScript(updateYaml, 'Dispatch pages and wait', 10);
  } catch (e) {
    need(false, `update.yml 里抠不出部署脚本：${e.message}`);
  }

  if (deployBody !== null) {
    const deployLib = join(work, 'deploy.sh');
    await writeFile(deployLib, deployBody);

    const { stdout: dep, stderr: depErr, code: depCode } = await shell(deployLib, '');
    const depAll = dep + depErr;
    need(depCode === 0, `deploy 脚本应成功，实际退出码 ${depCode}：${depErr.trim()}`);
    need(depAll.includes('pages run id'), 'deploy 脚本应报告它派发出的 pages run id');
    need(depAll.includes('pages 部署成功'), 'deploy 脚本应确认部署成功');
  }
} finally {
  await rm(work, { recursive: true, force: true });
}

if (fail.length) {
  console.error('产物上线/部署链路有回归：');
  for (const f of fail) console.error('  - ' + f);
  process.exit(1);
}
console.log('产物上线/部署链路通过（rid 纯数字、404 可自愈、部署归 update.yml 且能成功）');
