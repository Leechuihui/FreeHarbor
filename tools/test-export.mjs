#!/usr/bin/env node
/**
 * test-export.mjs — export.mjs 的冒烟测试
 *
 * export.mjs 用自身位置推导 ROOT，所以这里把 tools/ 拷进临时根目录、
 * 链接 node_modules，再喂一份 fixture 的 verified.json，让它在临时目录里
 * 完整跑一遍。真实 sub/ qr/ clients/ 不受影响。
 *
 * 重点守两件事：
 *   1. 畸形百分号转义的用户名（trojan 密码 pa%Vss）不再炸，且原样保留；
 *   2. 产物齐全、YAML/JSON 可解析、模板占位符全部被替换；
 *   3. 新鲜度条在有/无 data/published.json 两种情况下的显隐正确。
 */
import { mkdtemp, mkdir, cp, writeFile, readFile, readdir, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createRequire } from 'node:module';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(join(ROOT, 'package.json'));
const yaml = require('js-yaml');
const run = promisify(execFile);
// 站点地址必须与 export.mjs 同源推导，换域名（VPS 镜像 → GitHub Pages）时
// 测试不该再硬编码旧域名。
const SITE = (process.env.PAGES_URL || 'https://leechuihui.github.io/FreeHarbor/').replace(/\/*$/, '/');
const SITE_RE = SITE.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const work = await mkdtemp(join(tmpdir(), 'export-test-'));
try {
  await cp(join(ROOT, 'tools'), join(work, 'tools'), { recursive: true });
  await mkdir(join(work, 'data'), { recursive: true });
  // ESM 不认 NODE_PATH，直接链到真实依赖目录
  await symlink(join(ROOT, 'node_modules'), join(work, 'node_modules'), 'dir');

  const fixture = [
    {
      proto: 'vless', host: '1.2.3.4', port: '443', sni: 'a.example', net: 'tcp', tls: true,
      raw: 'vless://11111111-1111-1111-1111-111111111111@1.2.3.4:443?security=reality&pbk=abc&sid=00&fp=chrome#%V2raySaman',
      latency: 120, verified: 'ok',
    },
    {
      proto: 'vmess', host: '5.6.7.8', port: '8443', sni: '', net: 'ws', tls: true,
      raw: 'vmess://' + Buffer.from(JSON.stringify({ v: '2', add: '5.6.7.8', port: '8443', id: '22222222-2222-2222-2222-222222222222', aid: '0', net: 'ws', tls: 'tls' })).toString('base64'),
      latency: 210, verified: 'ok',
    },
    {
      // 坏转义密码：以前 decodeURIComponent 直接抛
      proto: 'trojan', host: '9.9.9.9', port: '443', sni: '', net: 'tcp', tls: true,
      raw: 'trojan://pa%Vss@9.9.9.9:443?security=tls#TrojanNode',
      latency: 300, verified: 'ok',
    },
    {
      proto: 'ss', host: '51.52.53.54', port: '8388', sni: '', net: 'tcp', tls: false,
      raw: 'ss://YWVzLTI1Ni1nY206cGFzcw@51.52.53.54:8388#Basic',
      latency: 400, verified: 'ok',
    },
    {
      proto: 'hysteria2', host: '7.8.9.10', port: '443', sni: '', net: 'quic', tls: true,
      raw: 'hysteria2://pw%Vbad@7.8.9.10:443?sni=h.example#Hy2',
      latency: 500, verified: 'ok',
    },
  ];
  await writeFile(join(work, 'data', 'verified.json'), JSON.stringify(fixture));
  // 内核区：故意把 macos 放在 windows 前面，验证渲染时按固定平台序重排
  await writeFile(join(work, 'data', 'kernel.json'), JSON.stringify({
    tag: 'v0.0.1-test',
    published: '2026-01-02T03:04:05Z',
    at: new Date().toISOString(),
    source: 'https://github.com/XTLS/Xray-core/releases/tag/v0.0.1-test',
    assets: [
      { platform: 'macos', arch: 'arm64-v8a', name: 'Xray-macos-arm64-v8a.zip', size: 2097152, sha256: 'b'.repeat(64), url: 'https://example.test/macos-arm64.zip' },
      { platform: 'linux', arch: '64', name: 'Xray-linux-64.zip', size: 1048576, sha256: 'a'.repeat(64), url: 'https://example.test/linux-64.zip' },
      { platform: 'windows', arch: '64', name: 'Xray-windows-64.zip', size: 3145728, sha256: 'c'.repeat(64), url: 'https://example.test/win64.zip' },
    ],
  }));
  await writeFile(join(work, 'data', 'clients.json'), JSON.stringify({
    at: new Date().toISOString(),
    release: 'https://github.com/o/r/releases/tag/clients',
    total: 4,
    apps: [
      {
        id: 'clash-verge', label: 'Clash Verge Rev', version: '2.5.10',
        upstream: 'https://github.com/clash-verge-rev/clash-verge-rev/releases/tag/v2.5.10',
        assets: [
          { platform: 'linux', arch: 'amd64', name: 'Clash.Verge_2.5.10_amd64.deb', size: 103408266, sha256: 'd'.repeat(64), url: 'https://github.com/o/r/releases/download/clients/Clash.Verge_2.5.10_amd64.deb', origin: 'https://up.test/c.deb' },
          { platform: 'windows', arch: 'x64', name: 'Clash.Verge_2.5.10_x64-setup.exe', size: 60045702, sha256: 'e'.repeat(64), url: 'https://github.com/o/r/releases/download/clients/Clash.Verge_2.5.10_x64-setup.exe', origin: 'https://up.test/c.exe' },
          { platform: 'macos', arch: 'arm64', name: 'Clash.Verge_2.5.10_aarch64.dmg', size: 80769307, sha256: 'f'.repeat(64), url: 'https://github.com/o/r/releases/download/clients/Clash.Verge_2.5.10_aarch64.dmg', origin: 'https://up.test/c-arm.dmg' },
        ],
      },
      {
        id: 'v2rayNG', label: 'v2rayNG', version: '2.3.15',
        upstream: 'https://github.com/2dust/v2rayNG/releases/tag/2.3.15',
        assets: [
          { platform: 'android', arch: 'universal', name: 'v2rayNG_2.3.15-fdroid_universal.apk', size: 71869421, sha256: '9'.repeat(64), url: 'https://github.com/o/r/releases/download/clients/v2rayNG_2.3.15-fdroid_universal.apk', origin: 'https://up.test/v.apk' },
        ],
      },
    ],
  }));
  await writeFile(
    join(work, 'data', 'published.json'),
    JSON.stringify({ at: new Date().toISOString(), epoch: Math.floor(Date.now() / 1000) })
  );

  let stdout = '';
  try {
    ({ stdout } = await run(process.execPath, [join(work, 'tools', 'export.mjs')], { cwd: work }));
  } catch (e) {
    console.error('export.mjs 崩了：');
    console.error(e.stderr || e.message);
    process.exit(1);
  }

  const fail = [];
  const check = (ok, msg) => {
    if (!ok) fail.push(msg);
  };

  const allTxt = await readFile(join(work, 'sub', 'all.txt'), 'utf8');
  const uris = allTxt.split('\n').filter(Boolean);
  check(uris.length === fixture.length, `订阅条数应为 ${fixture.length}，实际 ${uris.length}`);
  check(/VLESS-120ms-001/.test(allTxt), '节点名未按「协议-延迟-序号」重排');

  const clash = yaml.load(await readFile(join(work, 'clients', 'clash.yaml'), 'utf8'));
  check(clash.proxies.length === fixture.length, `clash 代理数不对：${clash.proxies.length}`);
  const trojan = clash.proxies.find((p) => p.type === 'trojan');
  check(trojan?.password === 'pa%Vss', `坏转义密码应原样保留，实际 ${JSON.stringify(trojan?.password)}`);
  const hy2 = clash.proxies.find((p) => p.type === 'hysteria2');
  check(hy2?.password === 'pw%Vbad', `hy2 坏转义密码应原样保留，实际 ${JSON.stringify(hy2?.password)}`);
  check(new Set(clash.proxies.map((p) => p.name)).size === clash.proxies.length, 'clash 代理名有重复');

  const singbox = JSON.parse(await readFile(join(work, 'clients', 'singbox.json'), 'utf8'));
  check(Array.isArray(singbox.outbounds), 'singbox outbounds 不是数组');

  const html = await readFile(join(work, 'index.html'), 'utf8');
  const readme = await readFile(join(work, 'README.md'), 'utf8');
  check(!/%%[A-Z_]+%%/.test(html), 'index.html 还有没替换的占位符');
  check(!/%%[A-Z_]+%%/.test(readme), 'README.md 还有没替换的占位符');

  const qrs = (await readdir(join(work, 'qr'))).filter((f) => f.endsWith('.png'));
  check(qrs.length >= fixture.length, `二维码数量不对：${qrs.length}`);
  check(qrs.includes('subscribe-verified.png'), '缺少 verified 订阅二维码');

  // 新鲜度条：有发布戳时必须渲染出纪元且不隐藏
  check(/id="fresh"[^>]*data-epoch="\d{10,}"/.test(html), '新鲜度条未带上发布戳纪元');
  // fill() 只是字符串替换：占位符拼错不会报错，只会原样漏到页面上
  check(!/%%[A-Z_]+%%/.test(html), 'index.html 还有没替换的占位符');
  check(!/id="fresh"[^>]*hidden/.test(html), '有发布戳时新鲜度条不该隐藏');

  // 内核区：有数据时必须按固定平台序出 tab，校验值可复制，只有首个面板可见
  check(!/id="kernsec"[^>]*hidden/.test(html), '有内核数据时内核区不该隐藏');
  const tabs = [...html.matchAll(/class="kern-tab"[^>]*data-platform="([^"]+)"/g)].map((m) => m[1]);
  check(tabs.join(',') === 'windows,linux,macos', `平台序不对：${tabs.join(',')}`);
  check((html.match(/class="kern-panel" role="tabpanel"/g) || []).length === 3, '面板数应等于平台数');
  check(html.includes('kern-panel-windows" aria-labelledby="kern-tab-windows">'), '首个面板不该 hidden');
  check(/kern-panel-linux" aria-labelledby="kern-tab-linux" hidden/.test(html), '非首个面板必须 hidden');
  check((html.match(/class="kern-copy" data-sum="/g) || []).length === 3, '每个带校验值的包都该有复制按钮');
  check(html.includes('2.0 MB') && html.includes('3.0 MB'), '包体积未按 MB 渲染');
  const readmeZh = await readFile(join(work, 'README.zh-CN.md'), 'utf8');
  check(/kern-chip ok"><b>3<\/b> <span data-i18n="kernelSumOk"/.test(html), '全部包都有校验值时徽章应是成功态且计数为 3');
  check(readme.includes('Xray-linux-64.zip'), 'README 缺少内核包直链');
  check(readme.includes('a'.repeat(64)), 'README 缺少 SHA-256 校验值');
  check(readmeZh.includes('Xray-linux-64.zip'), '中文 README 缺少内核包直链');
  // 安装包区：直链指向本仓库 release，逐条带 SHA-256，平台按固定序排
  check(!/id="clisec"[^>]*hidden/.test(html), '有安装包数据时下载区不该隐藏');
  const clRows = [...html.matchAll(/<div class="cli-row">([\s\S]*?)<\/div>/g)].map((m) => m[1]);
  check(clRows.length === 4, `安装包行数应为 4，实际 ${clRows.length}`);
  // 排序作用在 App 块内（块按 clients.json 顺序），块内必须按固定平台序
  const firstApp = html.slice(html.indexOf('class="cli-app"'), html.indexOf('class="cli-app"', html.indexOf('class="cli-app"') + 1));
  const clPfs = [...firstApp.matchAll(/class="cli-pf"><span data-i18n="pf([A-Za-z]+)"/g)].map((m) => m[1]);
  check(clPfs.join(',') === 'Windows,Macos,Linux', `块内平台序不对：${clPfs.join(',')}`);
  check(clRows.every((r) => r.includes('SHA-256')), '每行都该列出 SHA-256');
  check((html.match(/class="cli-copy"/g) || []).length === 4, '每个带校验值的包都该有复制按钮');
  // 主链走上游官方地址：账号被风控时本仓库 release 会整段 404
  check(html.includes('https://up.test/c.deb'), '安装包主链应指向上游官方地址');
  check((html.match(/class="cli-mirror"/g) || []).length === 4, '每个包都该有本仓库备份链接');
  // 订阅正文必须给站点地址，GitHub raw 只作为备份摆在旁边
  check(html.includes(SITE + 'sub/all.txt'), '订阅正文应指向站点');
  check(html.includes('https://raw.githubusercontent.com/Leechuihui/FreeHarbor/main/sub/all.txt'), '订阅应保留 GitHub 备份地址');
  // 首推档是 verified，明文地址必须排在 all 之前，否则首屏给出的是含死节点的那份
  check(
    html.indexOf('sub/verified.txt') < html.indexOf('sub/all.txt'),
    'verified 订阅地址应排在 all 之前'
  );
  // 页脚「订阅全文」走占位符，PAGES_URL 换域名时不能留硬编码
  check(html.includes(`<a href="${SITE}sub/all.txt" rel="nofollow">订阅全文</a>`), '页脚订阅全文应指向站点');
  check(html.includes('68.5 MB'), '体积应按 MB 渲染');
  check(/cli-chip ok"><b>4<\/b> <span data-i18n="cliSumOk"/.test(html), '全部带校验值时覆盖率徽章应为成功态且计数为 4');
  check(readme.includes('Clash.Verge_2.5.10_amd64.deb'), 'README 缺少安装包直链');
  check(readme.includes('https://up.test/c.deb'), 'README 安装包主链应指向上游');
  check(readmeZh.includes(SITE + 'sub/verified.txt'), 'README 订阅应指向站点');
  // 「推荐」档必须排最前，和页面首屏一致；排在最后等于把含死节点的那份当默认
  for (const [name, doc, head] of [
    ['README.md 中文段', readme, '### 一键订阅'],
    ['README.md 英文段', readme, '### One-tap subscription'],
    ['README.zh-CN.md', readmeZh, '## 一键订阅'],
  ]) {
    const body = doc.slice(doc.indexOf(head));
    const sec = body.slice(0, body.search(/\n\n<p align="center"><sub>[^<]*&nbsp;·&nbsp; (图 文 教 程|GUIDES)/));
    check(sec.indexOf('sub/verified.txt') < sec.indexOf('sub/all.txt'), `${name} 的 verified 订阅应排在 all 之前`);
  }
  check(readme.includes('d'.repeat(64)), 'README 缺少安装包 SHA-256');
  check(readmeZh.includes('v2rayNG_2.3.15-fdroid_universal.apk'), '中文 README 缺少安装包直链');
  check(/^### 客户端安装包/m.test(readme), '双语 README 的安装包标题应为三级');
  check(/^## 客户端安装包/m.test(readmeZh), '中文 README 的安装包标题应为二级');
  // 平台名走 data-i18n，中英切换由页面脚本负责，不能在服务端写死
  check(!/%%KERNEL[A-Z_]*%%/.test(readme), 'README 内核占位符残留');
  check(!/%%[A-Z_]+%%/.test(readmeZh), 'README.zh-CN.md 还有没替换的占位符');
  // 标题层级：纯中文 README 的章节本身就是 ##，双语 README 的章节在 ## 中文 / ## English 下用 ###。
  // 用错层级时 Markdown 不报错，只会把内核段静默缩成「客户端」的子节。
  check(/^## 内核下载/m.test(readmeZh), '中文 README 的内核标题应为二级');
  check(/^### 内核下载/m.test(readme), '双语 README 中文段的内核标题应为三级');
  check(/^### Download the core/m.test(readme), '双语 README 英文段的内核标题应为三级');
  // 页面里每个 data-i18n 都得中英成对，缺一条切换语言就会露出 key 名
  const pageTpl = await readFile(join(work, 'tools', '_page.part.html'), 'utf8');
  const zhAt = pageTpl.indexOf('zh: {');
  const enAt = pageTpl.indexOf('en: {');
  check(zhAt > 0 && enAt > zhAt, '找不到中英词条表');
  const zhDict = pageTpl.slice(zhAt, enAt);
  const enDict = pageTpl.slice(enAt);
  const usedKeys = [...html.matchAll(/data-i18n="([^"]+)"/g)].map((m) => m[1]);
  check(usedKeys.length > 0, '页面没有 data-i18n 词条');
  for (const key of new Set(usedKeys)) {
    check(zhDict.includes(key + ':'), `中文词条缺 ${key}`);
    check(enDict.includes(key + ':'), `英文词条缺 ${key}`);
  }

  // 单个包缺校验值：标「待补」、不给复制按钮，其余包照常，README 也标「待补」。
  // 一个包没校验值不该让整区消失，也不该留个点了复制不出东西的按钮。
  const kernelHole = JSON.parse(await readFile(join(work, 'data', 'kernel.json'), 'utf8'));
  kernelHole.assets.find((a) => a.platform === 'linux').sha256 = '';
  await writeFile(join(work, 'data', 'kernel.json'), JSON.stringify(kernelHole));
  ({ stdout } = await run(process.execPath, [join(work, 'tools', 'export.mjs')], { cwd: work }));
  const htmlHole = await readFile(join(work, 'index.html'), 'utf8');
  const readmeHole = await readFile(join(work, 'README.md'), 'utf8');
  check((htmlHole.match(/data-i18n="kernPending"/g) || []).length === 1, '缺校验值的包应标待补');
  const holeRows = [...htmlHole.matchAll(/<div class="kern-row">([\s\S]*?)<\/div>/g)]
    .map((m) => m[1])
    .filter((r) => r.includes('kernPending'));
  check(holeRows.length === 1 && !holeRows[0].includes('kern-copy'), '缺校验值的包不该给复制按钮');
  check((htmlHole.match(/class="kern-copy"/g) || []).length === 2, '其余包仍该有复制按钮');
  check(readmeHole.includes('待补'), 'README 缺校验值的包应标待补');
  // 导语不能继续声称「全部带校验值」，中英两份都得跟着降级
  check(readmeHole.includes('2 / 3'), '中文 README 导语应改成覆盖率');
  check(!readmeHole.includes('全部带官方 SHA-256'), '中文 README 导语不该还写全部带');
  const readmeHoleEn = await readFile(join(work, 'README.md'), 'utf8');
  check(readmeHoleEn.includes('only 2 of 3 carrying'), '英文 README 导语应改成覆盖率');
  check(!readmeHoleEn.includes('all carrying an official'), '英文 README 导语不该还写 all carrying');
  check(/<b>2 \/ 3<\/b> <span data-i18n="kernelSumPartial"/.test(htmlHole), '缺校验值时徽章应显示 2 / 3 并降级为部分');
  check(!/kern-chip ok"><b>3<\/b> <span data-i18n="kernelSumOk"/.test(htmlHole), '缺校验值时不该还显示全带');

  // 单个安装包缺校验值：不给出复制不出东西的按钮，覆盖率徽章降级
  const clHole = JSON.parse(await readFile(join(work, 'data', 'clients.json'), 'utf8'));
  clHole.apps[1].assets[0].sha256 = '';
  await writeFile(join(work, 'data', 'clients.json'), JSON.stringify(clHole));
  await run(process.execPath, [join(work, 'tools', 'export.mjs')], { cwd: work });
  const htmlClHole = await readFile(join(work, 'index.html'), 'utf8');
  check((htmlClHole.match(/class="cli-copy"/g) || []).length === 3, '缺校验值的安装包不该给复制按钮');
  check(/<b>3 \/ 4<\/b> <span data-i18n="cliSumPartial"/.test(htmlClHole), '缺校验值时覆盖率徽章应降级');
  check(htmlClHole.includes('cliPending'), '缺校验值的安装包应标待补');

  // 发布戳缺失（历史仓库 / 首次运行）时必须隐藏，而不是显示「未知」
  await rm(join(work, 'data', 'published.json'));
  ({ stdout } = await run(process.execPath, [join(work, 'tools', 'export.mjs')], { cwd: work }));
  const htmlNoStamp = await readFile(join(work, 'index.html'), 'utf8');
  check(/id="fresh"[^>]*hidden/.test(htmlNoStamp), '无发布戳时新鲜度条应隐藏');

  // 内核数据缺失时整区隐藏，不能留一个空壳标题
  await rm(join(work, 'data', 'kernel.json'));
  await writeFile(
    join(work, 'data', 'published.json'),
    JSON.stringify({ at: new Date().toISOString(), epoch: Math.floor(Date.now() / 1000) })
  );
  ({ stdout } = await run(process.execPath, [join(work, 'tools', 'export.mjs')], { cwd: work }));
  const htmlNoKernel = await readFile(join(work, 'index.html'), 'utf8');
  const readmeNoKernel = await readFile(join(work, 'README.md'), 'utf8');
  check(/id="kernsec"[^>]*hidden/.test(htmlNoKernel), '无内核数据时内核区应隐藏');
  check(/data-i18n="h6kernel"[^>]*hidden/.test(htmlNoKernel), '无内核数据时内核标题也要隐藏');
  check((htmlNoKernel.match(/class="kern-tab"/g) || []).length === 0, '无内核数据时不该留 tab');
  check(!readmeNoKernel.includes('Download the core'), '无内核数据时 README 不该留标题');
  check(!readmeNoKernel.includes('Xray-linux-64.zip'), '无内核数据时 README 不该留表体');
  const readmeNoKernelZh = await readFile(join(work, 'README.zh-CN.md'), 'utf8');
  check(!readmeNoKernelZh.includes('内核下载'), '无内核数据时中文 README 不该留标题');
  check(!readmeNoKernelZh.includes('Xray-linux-64.zip'), '无内核数据时中文 README 不该留表体');
  check(!/%%[A-Z_]+%%/.test(readmeNoKernelZh), '无内核数据时中文 README 不该留占位符');

  // 安装包数据缺失时同样整区隐藏，README 段一起消失
  await rm(join(work, 'data', 'clients.json'));
  await run(process.execPath, [join(work, 'tools', 'export.mjs')], { cwd: work });
  const htmlNoCl = await readFile(join(work, 'index.html'), 'utf8');
  const readmeNoCl = await readFile(join(work, 'README.md'), 'utf8');
  check(/id="clisec"[^>]*hidden/.test(htmlNoCl), '无安装包数据时下载区应隐藏');
  check(!htmlNoCl.includes('class="cli-app"'), '无安装包数据时不该留行');
  check(!readmeNoCl.includes('Client installers'), '无安装包数据时 README 不该留标题');
  check(!/%%CL[A-Z_]*%%/.test(htmlNoCl), '无安装包数据时不该留占位符');

  if (fail.length) {
    console.error('失败：');
    for (const f of fail) console.error('  - ' + f);
    process.exit(1);
  }
  console.log(`export 冒烟测试通过（${uris.length} 条，${qrs.length} 张码）`);
  console.log(stdout.trim().split('\n')[0]);
} finally {
  await rm(work, { recursive: true, force: true });
}
