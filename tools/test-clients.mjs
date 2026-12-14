#!/usr/bin/env node
/**
 * test-clients.mjs — clients-pick.mjs 的契约测试
 *
 * 挑选规则决定镜像哪些包，正则松一格就会把 .sig / .dgst 或
 * fixed_webview2 变体顺手带上去，而真跑一轮要下几百 MB 才看得出来。
 * 这里只测纯函数，不碰网络。
 *
 * 守三件事：
 *   1. 每条规则只认一个平台，且都在 PLATFORMS 里——平台名会直接进页面词条键，
 *      写错就成了空白的 data-i18n。
 *   2. 每条规则只匹配一个包：分支名里同时出现 universal 与签名文件时，
 *      不能把 .sig 选成安装包。
 *   3. 规则锚定文件名末尾，不受目录或前缀干扰。
 */
import { APPS, matchPicks } from './clients-pick.mjs';

const fail = [];
const check = (ok, msg) => {
  if (!ok) fail.push(msg);
};

// 与 clients.mjs 的平台固定序保持一致（页面按它排序）
const PLATFORMS = ['android', 'windows', 'macos', 'linux'];

// ---- 1. 规则结构 ----
const ids = new Set();
for (const app of APPS) {
  check(app.id && app.label && app.repo, `App ${app.id || '?'} 缺 id/label/repo`);
  check(!ids.has(app.id), `App id 重复：${app.id}`);
  ids.add(app.id);
  check(app.repo.includes('/'), `${app.id} 的 repo 应为 owner/name`);
  check(Array.isArray(app.pick) && app.pick.length, `${app.id} 没有挑选规则`);
  for (const rule of app.pick) {
    check(rule.re instanceof RegExp, `${app.id} 的规则不是正则`);
    check(PLATFORMS.includes(rule.platform), `${app.id} 的平台 ${rule.platform} 不在白名单里`);
    check(rule.arch, `${app.id} 的规则缺 arch`);
  }
}

// ---- 2. 只匹配安装包，不匹配签名与变体 ----
const CASES = {
  v2rayNG: {
    names: [
      'v2rayNG_2.3.15-fdroid_universal.apk.sig',
      'v2rayNG_2.3.15-fdroid_universal.apk',
      'v2rayNG_2.3.15-fdroid_arm64-v8a.apk',
      'v2rayNG_2.3.15-fdroid-universal.apk.dgst',
    ],
    want: 'v2rayNG_2.3.15-fdroid_universal.apk',
  },
  v2rayN: {
    names: ['v2rayN-windows-64.zip.sig', 'v2rayN-windows-64.zip', 'v2rayN-windows-64-fixed_webview2.zip'],
    want: 'v2rayN-windows-64.zip',
  },
  'clash-verge': {
    names: [
      'Clash.Verge_2.5.10_x64-setup.exe.sig',
      'Clash.Verge_2.5.10_x64-setup.exe',
      'Clash.Verge_2.5.10_x64.dmg',
      'Clash.Verge_2.5.10_aarch64.dmg',
      'Clash.Verge_2.5.10_amd64.deb.sig',
      'Clash.Verge_2.5.10_amd64.deb',
      'Clash.Verge_2.5.10_amd64.AppImage',
    ],
    want: ['Clash.Verge_2.5.10_x64-setup.exe', 'Clash.Verge_2.5.10_x64.dmg', 'Clash.Verge_2.5.10_aarch64.dmg', 'Clash.Verge_2.5.10_amd64.deb'],
  },
};

for (const app of APPS) {
  const c = CASES[app.id];
  check(!!c, `${app.id} 没有对应的挑选用例，新加的 App 记得补`);
  if (!c) continue;
  const got = matchPicks(app, c.names).map((m) => m.hit);
  const want = Array.isArray(c.want) ? c.want : [c.want];
  check(
    JSON.stringify(got) === JSON.stringify(want),
    `${app.id} 挑错了：期望 ${want.join(' / ')}，实际 ${got.join(' / ') || '（空）'}`
  );
  for (const name of got) {
    check(!/\.(sig|dgst)$/.test(name), `${app.id} 把签名文件当成安装包了：${name}`);
  }
  check(!got.some((n) => /fixed_webview2|AppImage/.test(n)), `${app.id} 挑了未接入的变体`);
}

// ---- 3. 一条都没有时返回空数组，不抛 ----
check(JSON.stringify(matchPicks(APPS[0], [])) === '[]', '上游没有 asset 时应返回空数组');
check(JSON.stringify(matchPicks(APPS[0], null)) === '[]', 'asset 名单缺失时应返回空数组');

if (fail.length) {
  console.error('失败：');
  for (const f of fail) console.error('  - ' + f);
  process.exit(1);
}
console.log('安装包挑选测试通过（平台合法、不挑签名与变体、规则锚定文件名）');
