#!/usr/bin/env node
/**
 * test-page.mjs — 页面脚本的行为测试（jsdom）
 *
 * 内核区是原生 tab：roving tabindex、方向键环绕、面板显隐、校验值复制、
 * 平台名跟语言走。这些全靠 _page.part.html 末尾那段内联脚本，而语法检查
 * 看不出「脚本中途抛异常」——曾经 tickFresh 在 FRESH 赋值前就被首帧
 * applyLang 调到，整段脚本中断，tab 和复制按钮全都没绑上，页面看着正常
 * 但一个都点不动。所以这里真的把页面跑起来，逐个去点。
 *
 * 页面在临时目录里现场渲染，不读仓库里可能过期的 index.html。
 */
import { mkdtemp, mkdir, cp, writeFile, readFile, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const run = promisify(execFile);
const work = await mkdtemp(join(tmpdir(), 'page-test-'));

const fail = [];
const check = (ok, msg) => {
  if (!ok) fail.push(msg);
};

let dom;
try {
  await cp(join(ROOT, 'tools'), join(work, 'tools'), { recursive: true });
  await mkdir(join(work, 'data'), { recursive: true });
  await symlink(join(ROOT, 'node_modules'), join(work, 'node_modules'), 'dir');

  await writeFile(
    join(work, 'data', 'verified.json'),
    JSON.stringify([
      {
        proto: 'vless', host: '1.2.3.4', port: '443', sni: 'a.example', net: 'tcp', tls: true,
        raw: 'vless://11111111-1111-1111-1111-111111111111@1.2.3.4:443?security=reality&pbk=abc&sid=00#Node',
        latency: 120, verified: 'ok',
      },
    ])
  );
  const assets = [];
  for (const platform of ['windows', 'linux', 'macos']) {
    assets.push({
      platform, arch: '64', name: `Xray-${platform}-64.zip`, size: 1048576,
      sha256: String(assets.length + 1).repeat(64), url: `https://example.test/${platform}.zip`,
    });
  }
  await writeFile(
    join(work, 'data', 'kernel.json'),
    JSON.stringify({ tag: 'v0.0.1-test', published: '2026-01-02T03:04:05Z', at: new Date().toISOString(), source: 'https://example.test/rel', assets })
  );
  // 安装包区夹具：4 个包，正好对上 cli-copy 的期望条数
  await writeFile(join(work, 'data', 'clients.json'), JSON.stringify({
    at: new Date().toISOString(),
    release: 'https://github.com/o/r/releases/tag/clients',
    total: 4,
    apps: [{
      id: 'clash-verge', label: 'Clash Verge Rev', version: '2.5.10',
      upstream: 'https://github.com/clash-verge-rev/clash-verge-rev/releases/tag/v2.5.10',
      assets: [
        { platform: 'windows', arch: 'x64', name: 'c.exe', size: 60045702, sha256: 'e'.repeat(64), url: 'https://example.test/c.exe' },
        { platform: 'macos', arch: 'arm64', name: 'c-arm.dmg', size: 80769307, sha256: 'f'.repeat(64), url: 'https://example.test/c-arm.dmg' },
        { platform: 'linux', arch: 'amd64', name: 'c.deb', size: 103408266, sha256: 'd'.repeat(64), url: 'https://example.test/c.deb' },
        { platform: 'android', arch: 'universal', name: 'v.apk', size: 71869421, sha256: '9'.repeat(64), url: 'https://example.test/v.apk' },
      ],
    }],
  }));
  await writeFile(
    join(work, 'data', 'published.json'),
    JSON.stringify({ at: new Date().toISOString(), epoch: Math.floor(Date.now() / 1000) })
  );

  await run(process.execPath, [join(work, 'tools', 'export.mjs')], { cwd: work });
  const html = await readFile(join(work, 'index.html'), 'utf8');

  // 页面里的外部图片/样式不取，只跑内联脚本
  const { JSDOM } = await import('jsdom');
  dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://example.test/' });
  const { document, Event, KeyboardEvent } = dom.window;

  // 脚本若在半路崩掉，jsdom 会把异常抛到这里
  const tabs = [...document.querySelectorAll('.kern-tab')];
  const panels = [...document.querySelectorAll('.kern-panel')];
  check(tabs.length === 3, `tab 数应为 3，实际 ${tabs.length}`);
  check(panels.filter((p) => !p.hidden).length === 1, '初始应只有一个面板可见');
  check(tabs[0].getAttribute('aria-selected') === 'true', '初始应选中首个 tab');
  check(tabs.slice(1).every((t) => t.tabIndex === -1), '非选中 tab 应 tabindex=-1');

  // 平台名是原文，得靠脚本换成人话，暴露了就是没绑上
  check(tabs[0].textContent === 'Windows', `首个 tab 应本地化为 Windows，实际 ${tabs[0].textContent}`);
  check(tabs[1].textContent === 'Linux', 'linux 应本地化为 Linux');

  const copyBtns = [...document.querySelectorAll('.kern-copy')];
  check(copyBtns.length === 3, `复制按钮应为 3 个，实际 ${copyBtns.length}`);

  // 复制：jsdom 没有剪贴板，走 execCommand 回退路径
  let copied = '';
  document.execCommand = () => {
    copied = document.querySelector('textarea').value;
    return true;
  };

  // 平台名跟语言走：切英文后再切回来
  const zh = [...document.querySelectorAll('.lang button')].find((b) => b.dataset.lang === 'zh');
  const en = [...document.querySelectorAll('.lang button')].find((b) => b.dataset.lang === 'en');
  zh.dispatchEvent(new Event('click', { bubbles: true }));
  check(copyBtns[0].textContent === '复制', `中文下按钮应为「复制」，实际 ${copyBtns[0].textContent}`);
  en.dispatchEvent(new Event('click', { bubbles: true }));
  check(copyBtns[0].textContent === 'copy', `英文下按钮应为「copy」，实际 ${copyBtns[0].textContent}`);
  // 校验值徽章的词条键是动态挑的（全带 / 部分），键名打错就会直接露出来
  const sumChip = document.querySelector('[data-i18n="kernelSumOk"], [data-i18n="kernelSumPartial"] span');
  check(!!sumChip, '找不到校验值徽章');
  const sumLabel = sumChip.closest('.kern-chip').querySelector('span:last-child');
  check(sumLabel.textContent === 'every package carries an official SHA-256', `英文下徽章文案应切换，实际 ${sumLabel.textContent}`);
  zh.dispatchEvent(new Event('click', { bubbles: true }));
  check(sumLabel.textContent === '每个包都带官方 SHA-256', `中文下徽章文案应切回，实际 ${sumLabel.textContent}`);
  const chipsWithKey = [...document.querySelectorAll('.kern-chip [data-i18n]')]
    .filter((e) => /^kernel[A-Z]/.test(e.dataset.i18n) && e.textContent.startsWith('kernel'));
  check(chipsWithKey.length === 0, '徽章不该残留词条键名');
  en.dispatchEvent(new Event('click', { bubbles: true }));
  check(tabs[0].textContent === 'Windows', '英文下 windows 文案不该变');
  zh.dispatchEvent(new Event('click', { bubbles: true }));

  // 点开一个面板
  tabs[1].dispatchEvent(new Event('click', { bubbles: true }));
  check(tabs[1].getAttribute('aria-selected') === 'true', '点击后应选中该 tab');
  check(!panels[1].hidden, '点击后面板应可见');
  check(panels[0].hidden, '点击后原面板应隐藏');

  // 左右键环绕，到头要回卷
  tabs[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  check(tabs[2].getAttribute('aria-selected') === 'true', '方向键应移到下一个 tab');
  check(tabs[2].tabIndex === 0, '移动后应更新 tabindex');
  tabs[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  check(tabs[0].getAttribute('aria-selected') === 'true', '最后一个 tab 往右应回到第一个');

  // 复制当前面板的校验值，并标记已复制
  const btn = document.querySelector('#kern-panel-windows .kern-copy');
  btn.dispatchEvent(new Event('click', { bubbles: true }));
  check(copied === btn.dataset.sum, '复制内容应为该行校验值');
  check(btn.textContent === '已复制', '复制后按钮应变为已复制');
  // 连点：第二个定时器排上，前一个不能提前把提示抹回去
  btn.dispatchEvent(new Event('click', { bubbles: true }));
  check(btn.textContent === '已复制', '连点后提示应保持已复制');
  check(btn.dataset.done === '1', '连点后仍应是已复制态');

  // 安装包区：复制按钮带自己的词条键，不能错拿内核区的，也不能漏绑
  const clCopy = [...document.querySelectorAll('.cli-copy')];
  check(clCopy.length === 4, `安装包复制按钮应为 4 个，实际 ${clCopy.length}`);
  const clBtn = clCopy[0];
  check(clBtn.textContent === '复制', `安装包按钮初始应为「复制」，实际 ${clBtn.textContent}`);
  clBtn.dispatchEvent(new Event('click', { bubbles: true }));
  check(copied === clBtn.dataset.sum, '安装包复制内容应为该行校验值');
  check(clBtn.textContent === '已复制', `安装包复制后应为「已复制」，实际 ${clBtn.textContent}`);
  // 两个区互不串台：内核按钮早先已被点过，仍应是它自己的已复制态
  check(document.querySelector('.kern-copy').textContent === '已复制', '内核按钮不该被安装包复制影响');

  // 语言切换：下载按钮文字、平台提示、覆盖率徽章都得跟着走
  en.dispatchEvent(new Event('click', { bubbles: true }));
  check(clBtn.textContent === 'copied', `英文下安装包按钮应为 copied，实际 ${clBtn.textContent}`);
  const clHint = document.querySelector('.cli-hint[data-hint-zh]');
  check(clHint.textContent.includes('side-load'), `英文下平台提示应换英文，实际 ${clHint.textContent}`);
  const clSum = document.querySelector('.cli-chip.ok span[data-i18n="cliSumOk"]');
  check(clSum.textContent === 'every package carries an official SHA-256', `英文下覆盖率徽章应切换，实际 ${clSum.textContent}`);
  const clDl = document.querySelector('.cli-dl span[data-i18n]');
  check(clDl.textContent === 'download', `英文下下载按钮应为 download，实际 ${clDl.textContent}`);
  zh.dispatchEvent(new Event('click', { bubbles: true }));
  check(clHint.textContent.includes('APK 直接装'), '中文下平台提示应切回');
  check(clSum.textContent === '每个包都带官方 SHA-256', '中文下覆盖率徽章应切回');

  if (fail.length) {
    console.error('失败：');
    for (const f of fail) console.error('  - ' + f);
    process.exit(1);
  }
  console.log('页面行为测试通过（tab 语义、键盘环绕、复制、双语切换）');
} catch (e) {
  console.error('页面脚本跑挂了：');
  console.error(e.stack || e.message);
  process.exit(1);
} finally {
  if (dom) dom.window.close();
  await rm(work, { recursive: true, force: true });
}
