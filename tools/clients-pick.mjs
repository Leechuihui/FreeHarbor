#!/usr/bin/env node
/**
 * clients-pick.mjs — 安装包的挑选白名单与匹配逻辑
 *
 * 从 clients.mjs 拆出来：这部分是纯数据 + 纯函数，单测不用起网络，
 * 改正则时能立刻跑测试，而不是下几百 MB 才发现把 .sig 挑进来了。
 */
export const APPS = [
  {
    id: 'v2rayNG',
    label: 'v2rayNG',
    repo: '2dust/v2rayNG',
    pick: [{ re: /_universal\.apk$/, platform: 'android', arch: 'universal' }],
  },
  {
    id: 'v2rayN',
    label: 'v2rayN',
    repo: '2dust/v2rayN',
    pick: [{ re: /^v2rayN-windows-64\.zip$/, platform: 'windows', arch: 'x64' }],
  },
  {
    id: 'clash-verge',
    label: 'Clash Verge Rev',
    repo: 'clash-verge-rev/clash-verge-rev',
    pick: [
      { re: /_x64-setup\.exe$/, platform: 'windows', arch: 'x64' },
      { re: /_x64\.dmg$/, platform: 'macos', arch: 'x64' },
      { re: /_aarch64\.dmg$/, platform: 'macos', arch: 'arm64' },
      { re: /_amd64\.deb$/, platform: 'linux', arch: 'amd64' },
    ],
  },
];

/**
 * 按白名单正则从上游 asset 名单里挑包，每条规则只取第一个命中。
 * 抽成纯函数是为了能单测：正则一改就可能把 .sig 或 fixed_webview2 带进来，
 * 真跑一轮要下几百 MB 才发现挑错。
 * @returns {{rule: object, hit: object}[]} 命中的规则与 asset
 */
export function matchPicks(app, assetNames) {
  const out = [];
  for (const rule of app.pick) {
    const name = (assetNames || []).find((n) => rule.re.test(n));
    if (name) out.push({ rule, hit: name });
  }
  return out;
}
