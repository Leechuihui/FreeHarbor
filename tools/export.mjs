#!/usr/bin/env node
/**
 * export.mjs — 从 data/checked.json 生成全部产物
 *
 * 产出：
 *   sub/all.txt          明文订阅（全部存活节点，按延迟排序）
 *   sub/all.base64.txt   base64 订阅（v2rayN / Shadowrocket 通用导入格式）
 *   sub/best.txt         最快 40 条
 *   sub/<proto>.txt      按协议拆分
 *   qr/*.png             每条节点一个二维码 + 订阅总码 + 单节点聚合页用码
 *   clients/clash.yaml   Clash / Mihomo 配置
 *   clients/singbox.json Sing-box 配置
 *   index.html           静态落地页（GitHub Pages）
 *   README.md            仓库首页说明（中英双语）
 *   README.zh-CN.md      纯中文说明
 *
 * 节点名统一重排成「协议-延迟-序号」，去上游广告，同 host 去重。
 */
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import QRCode from 'qrcode';
import * as yaml from 'js-yaml';
import { usernameOf } from './util.mjs';
import { lookupCountries } from './geo.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OWNER = process.env.REPO_OWNER || 'Leechuihui';
const REPO = process.env.REPO_NAME || 'FreeHarbor';
const PAGES = process.env.PAGES_URL || 'https://leechuihui.github.io/FreeHarbor/';
// 站点根（带斜杠）。订阅和二维码都走这里（安装包见下方 cliLinks）：
// raw.githubusercontent.com 与 github.com/releases 在匿名访问被风控时整段 404，
// 静态站由 VPS 自己发布，不经过 GitHub，所以它才是可靠的那一路。
const SITE = PAGES.replace(/\/*$/, '/');
// raw 只留作兜底：GitHub 恢复匿名访问后仍能直接用这一行。
const RAW = `https://raw.githubusercontent.com/${OWNER}/${REPO}/main/`;

/** 订阅地址：站点为主，raw 作为镜像（页面上两者同时给出，让读者自行切换）。 */
const subLinks = (path) => ({
  url: SITE + path,
  mirror: RAW + path,
});
/**
 * 安装包链接：主链走上游官方 release，本仓库 release 作备份。
 * 账号被风控时 github.com/<OWNER> 的 release 页和资产直链会整段 404，
 * 而上游仓库（2dust / clash-verge-rev）照常可匿名下载，所以主链必须给上游。
 * 站点目前不落安装包（VPS 只同步 index.html / assets / qr / sub / clients），
 * 所以这里不走 SITE。
 */
const cliLinks = (name, origin) => ({
  url: origin || `https://github.com/${OWNER}/${REPO}/releases/download/${process.env.CLIENTS_TAG || 'clients'}/${name}`,
  mirror: `https://github.com/${OWNER}/${REPO}/releases/download/${process.env.CLIENTS_TAG || 'clients'}/${name}`,
});
const SUBS = {
  all: subLinks('sub/all.txt'),
  base64: subLinks('sub/all.base64.txt'),
  best: subLinks('sub/best.txt'),
  verified: subLinks('sub/verified.txt'),
};

const TOP_N = 200;
const QR_N = 60;

// 发布戳：本文件由 stamp.mjs 在发布路径上写，跟着产物进同一个提交，
// 所以它等于「这批节点真正上线的时刻」。缺失时退回 0，页面显示「未知」。
let PUB_EPOCH = 0;
try {
  PUB_EPOCH = Number(JSON.parse(await readFile(join(ROOT, 'data', 'published.json'), 'utf8')).epoch) || 0;
} catch {
  PUB_EPOCH = 0;
}

// 优先用真实验证过的节点（能出网），没有再退回 TCP 探测结果
let source = 'checked';
let checked;
try {
  checked = JSON.parse(await readFile(join(ROOT, 'data', 'verified.json'), 'utf8'));
  source = 'verified';
} catch {
  // 静默回退会掩盖「verify 崩了」：CI 全绿但全是未验证节点
  console.error('警告: 没有 data/verified.json，回退到 TCP 探测结果（节点未经出网验证）');
  checked = JSON.parse(await readFile(join(ROOT, 'data', 'checked.json'), 'utf8'));
}
// verified.json 里 ok 的排前面（已按延迟升序），skip 的垫底
checked.sort((a, b) => (a.verified === 'ok' ? 0 : 1) - (b.verified === 'ok' ? 0 : 1));

// 已验证出网的全量保留；未验证的才受 TOP_N 名额和同 host 两条的限制，
// 免得名额先被垫底的未验证节点占满
const picked = checked.filter((n) => n.verified === 'ok');
const perHost = new Map();
for (const n of picked) perHost.set(n.host, (perHost.get(n.host) || 0) + 1);

for (const n of checked) {
  if (n.verified === 'ok') continue;
  if (picked.length >= TOP_N) break;
  const c = perHost.get(n.host) || 0;
  if (c >= 2) continue;
  perHost.set(n.host, c + 1);
  picked.push(n);
}

if (!picked.length) {
  console.error('没有可用节点可导出');
  process.exit(1);
}

/** 重命名：国家码-协议-延迟ms-序号，并重建 URI 的 #fragment */
function rename(node, i) {
  // 未验证 / 连不通的节点没有 latency，别拼出 undefinedms
  const lat = node.latency === undefined ? '-' : `${node.latency}ms`;
  const cc = node.cc ? `${node.cc}-` : '';
  const name = `${cc}${node.proto.toUpperCase()}-${lat}-${String(i + 1).padStart(3, '0')}`;
  const raw = node.raw.includes('#') ? node.raw.slice(0, node.raw.indexOf('#')) : node.raw;
  return { ...node, name, uri: `${raw}#${encodeURIComponent(name)}` };
}

// 用拨号 IP 查国家；查不到就留空，页面显示「—」
const geoMap = await lookupCountries(picked.map((n) => n.dial || n.host));
const pickedGeo = picked.map((n) => {
  const g = geoMap.get(n.dial || n.host);
  return g ? { ...n, cc: g.cc, countryEn: g.en, countryZh: g.zh, flag: g.flag } : { ...n };
});
const nodes = pickedGeo.map(rename);

for (const dir of ['sub', 'qr', 'clients']) {
  await rm(join(ROOT, dir), { recursive: true, force: true });
  await mkdir(join(ROOT, dir), { recursive: true });
}

// ---------- 订阅文件 ----------
const allTxt = nodes.map((n) => n.uri).join('\n') + '\n';
await writeFile(join(ROOT, 'sub', 'all.txt'), allTxt);
await writeFile(
  join(ROOT, 'sub', 'all.base64.txt'),
  Buffer.from(allTxt).toString('base64') + '\n'
);
await writeFile(join(ROOT, 'sub', 'best.txt'), nodes.slice(0, 40).map((n) => n.uri).join('\n') + '\n');

// 只含真实验证出网的节点：客户端导入这个，不会拿到「未验证」的垫底填充
const okUris = nodes.filter((n) => n.verified === 'ok').map((n) => n.uri);
await writeFile(join(ROOT, 'sub', 'verified.txt'), okUris.length ? okUris.join('\n') + '\n' : '');

const protos = [...new Set(nodes.map((n) => n.proto))];
const hasVerify = source === 'verified';
// 没有验证结果时，全部节点都是「节点」；有验证结果时只数真正出网的
const okCount = hasVerify ? nodes.filter((n) => n.verified === 'ok').length : nodes.length;
const skipCount = nodes.length - okCount;
const fastest = hasVerify ? nodes.find((n) => n.verified === 'ok') || nodes[0] : nodes[0];
for (const p of protos) {
  const list = nodes.filter((n) => n.proto === p);
  await writeFile(join(ROOT, 'sub', `${p}.txt`), list.map((n) => n.uri).join('\n') + '\n');
}

// ---------- 二维码 ----------
const QR_OPT = { width: 320, margin: 1, errorCorrectionLevel: 'M' };

async function qr(file, text) {
  await QRCode.toFile(join(ROOT, 'qr', file), text, QR_OPT);
}

// 二维码只编码一路地址，所以用站点：扫出来的是扫码那一刻就能打开的链接。
await qr('subscribe-all.png', SUBS.all.url);
await qr('subscribe-base64.png', SUBS.base64.url);
await qr('subscribe-best.png', SUBS.best.url);
await qr('subscribe-verified.png', SUBS.verified.url);
await qr('pages.png', PAGES);

for (let i = 0; i < Math.min(QR_N, nodes.length); i++) {
  await qr(`node-${String(i + 1).padStart(3, '0')}.png`, nodes[i].uri);
}

// ---------- Clash / Mihomo ----------
/** URI 查询串里的传输层参数；ws / grpc 的字段各家写法不同，这里各给一份 */
const transportParams = (q) => ({
  net: q.get('type') || 'tcp',
  path: q.get('path') || '/',
  host: q.get('host') || '',
  serviceName: q.get('serviceName') || q.get('path') || '',
});

/** ssr:// 的 body 是 base64(host:port:proto:method:obfs:pass_b64/?params) */
function ssrParts(raw) {
  const decoded = Buffer.from(raw.slice(6).split('#')[0].split('?')[0], 'base64').toString('utf8');
  const p = decoded.split(':');
  if (p.length < 6) return null;
  const b64 = (s) => Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');
  return {
    protocol: p[2] || 'origin',
    method: p[3],
    obfs: p[4] || 'plain',
    password: b64(p[5]),
  };
}

/** tuic://uuid:password@host:port?... —— 凭证在 userinfo 里，可能带冒号 */
function tuicParts(raw) {
  const body = raw.slice(7).split('#')[0];
  const at = body.lastIndexOf('@');
  if (at < 0) return null;
  const [uuid, ...rest] = body.slice(0, at).split(':');
  if (!uuid) return null;
  return { uuid, password: rest.join(':') };
}

const clashProxies = nodes.map((n) => {
  const base = { name: n.name, server: n.host, port: Number(n.port) };
  const sni = n.sni && n.sni !== n.host ? n.sni : undefined;
  switch (n.proto) {
    case 'ss': {
      const body = n.raw.slice(5).split('#')[0].split('@')[0];
      const ui = body.includes(':') ? body : Buffer.from(body, 'base64').toString('utf8');
      const idx = ui.indexOf(':');
      return { ...base, type: 'ss', cipher: ui.slice(0, idx), password: ui.slice(idx + 1), udp: true };
    }
    case 'vmess': {
      const j = JSON.parse(Buffer.from(n.raw.slice(8).split('#')[0], 'base64').toString('utf8'));
      return {
        ...base,
        type: 'vmess',
        uuid: j.id,
        alterId: Number(j.aid || 0),
        cipher: 'auto',
        tls: j.tls === 'tls',
        servername: sni,
        network: j.net || 'tcp',
        'ws-opts': j.net === 'ws' ? { path: j.path || '/', headers: { Host: j.host || n.host } } : undefined,
        udp: true,
      };
    }
    case 'vless': {
      const q = new URL(n.raw).searchParams;
      const t = transportParams(q);
      return {
        ...base,
        type: 'vless',
        uuid: q.get('id') || new URL(n.raw).username,
        tls: n.tls,
        servername: sni,
        flow: q.get('flow') || undefined,
        'reality-opts': q.get('security') === 'reality'
          ? { 'public-key': q.get('pbk'), 'short-id': q.get('sid') || '' }
          : undefined,
        'client-fingerprint': q.get('fp') || 'chrome',
        network: t.net,
        // 声明了 ws 却没有 path/Host 的配置客户端会直接拒；传输层参数必须跟着 network 走
        'ws-opts': t.net === 'ws'
          ? { path: t.path, headers: { Host: t.host || sni || n.host } }
          : undefined,
        'grpc-opts': t.net === 'grpc' ? { 'grpc-service-name': t.serviceName } : undefined,
        udp: true,
      };
    }
    case 'trojan':
      return {
        ...base,
        type: 'trojan',
        password: usernameOf(n.raw),
        sni: sni || n.host,
        skipCertVerify: true,
        udp: true,
      };
    case 'hysteria2':
      return { ...base, type: 'hysteria2', password: usernameOf(n.raw), sni: sni || n.host, skipCertVerify: true };
    case 'ssr': {
      const s = ssrParts(n.raw);
      if (!s) return null;
      return {
        ...base,
        type: 'ssr',
        cipher: s.method,
        password: s.password,
        protocol: s.protocol,
        obfs: s.obfs,
        udp: true,
      };
    }
    case 'tuic': {
      const t = tuicParts(n.raw);
      if (!t) return null;
      return {
        ...base,
        type: 'tuic',
        uuid: t.uuid,
        password: t.password,
        sni: sni || n.host,
        skipCertVerify: true,
        udp: true,
      };
    }
    default:
      return null;
  }
}).filter(Boolean);

/** 递归剔除 undefined，js-yaml 对 undefined 会输出 null 占位 */
function prune(v) {
  if (Array.isArray(v)) return v.map(prune);
  if (v && typeof v === 'object') {
    const out = {};
    for (const [k, val] of Object.entries(v)) {
      if (val === undefined) continue;
      out[k] = prune(val);
    }
    return out;
  }
  return v;
}

const clashDoc = {
  'mixed-port': 7890,
  'allow-lan': true,
  mode: 'rule',
  'log-level': 'info',
  ipv6: false,
  proxies: clashProxies.map(prune),
  'proxy-groups': [
    {
      name: '自动选择',
      type: 'url-test',
      url: 'http://www.gstatic.com/generate_204',
      interval: 300,
      tolerance: 50,
      proxies: clashProxies.map((p) => p.name),
    },
    {
      name: '手动选择',
      type: 'select',
      proxies: ['自动选择', ...clashProxies.map((p) => p.name)],
    },
  ],
  rules: ['GEOIP,CN,DIRECT', 'MATCH,自动选择'],
};

const clashHeader =
  '# 由 tools/export.mjs 自动生成，勿手改\n' +
  `# 节点数：${clashProxies.length}　更新：${new Date().toISOString()}\n` +
  `# 订阅地址：${SUBS.all.url}\n# 镜像：${SUBS.all.mirror}\n\n`;

const clash = clashHeader + yaml.dump(clashDoc, { lineWidth: 200, noRefs: true });
await writeFile(join(ROOT, 'clients', 'clash.yaml'), clash);

// ---------- Sing-box ----------
const singbox = {
  log: { level: 'info' },
  dns: { servers: [{ tag: 'cf', address: 'https://1.1.1.1/dns-query' }] },
  inbounds: [
    { type: 'mixed', tag: 'mixed-in', listen: '127.0.0.1', listen_port: 7890 },
  ],
  outbounds: [
    ...nodes.map((n) => {
      const sni = n.sni && n.sni !== n.host ? n.sni : undefined;
      switch (n.proto) {
        case 'vless': {
          const q = new URL(n.raw).searchParams;
          const t = transportParams(q);
          const transport =
            t.net === 'ws'
              ? { type: 'ws', path: t.path, headers: { Host: t.host || sni || n.host } }
              : t.net === 'grpc'
                ? { type: 'grpc', service_name: t.serviceName }
                : t.net === 'httpupgrade'
                  ? { type: 'httpupgrade', path: t.path, host: t.host || sni || n.host }
                  : undefined;
          return {
            type: 'vless', tag: n.name, server: n.host, server_port: Number(n.port),
            uuid: q.get('id') || new URL(n.raw).username, flow: q.get('flow') || undefined,
            // 非 TLS 的 vless 不能被强行开 TLS，否则握手必失败
            tls: n.tls ? {
              enabled: true,
              server_name: sni || n.host,
              insecure: true,
              utls: { enabled: true, fingerprint: q.get('fp') || 'chrome' },
              reality: q.get('security') === 'reality'
                ? { enabled: true, public_key: q.get('pbk'), short_id: q.get('sid') || '' }
                : undefined,
            } : undefined,
            transport,
          };
        }
        case 'vmess': {
          const j = JSON.parse(Buffer.from(n.raw.slice(8).split('#')[0], 'base64').toString('utf8'));
          return {
            type: 'vmess', tag: n.name, server: n.host, server_port: Number(n.port),
            uuid: j.id, security: 'auto', alter_id: Number(j.aid || 0),
            transport: j.net === 'ws' ? { type: 'ws', path: j.path || '/', headers: { Host: j.host || n.host } } : undefined,
            tls: j.tls === 'tls' ? { enabled: true, server_name: j.sni || n.host, insecure: true } : undefined,
          };
        }
        case 'trojan':
          return {
            type: 'trojan', tag: n.name, server: n.host, server_port: Number(n.port),
            password: usernameOf(n.raw),
            tls: { enabled: true, server_name: sni || n.host, insecure: true },
          };
        case 'hysteria2':
          return {
            type: 'hysteria2', tag: n.name, server: n.host, server_port: Number(n.port),
            password: usernameOf(n.raw),
            tls: { enabled: true, server_name: sni || n.host, insecure: true },
          };
        case 'ss': {
          // SIP002 允许明文 cipher:pass，只有不带冒号时才是 base64
          const body = n.raw.slice(5).split('#')[0].split('@')[0];
          const ui = body.includes(':') ? body : Buffer.from(body, 'base64').toString('utf8');
          const idx = ui.indexOf(':');
          return {
            type: 'shadowsocks', tag: n.name, server: n.host, server_port: Number(n.port),
            method: ui.slice(0, idx), password: ui.slice(idx + 1),
          };
        }
        case 'ssr': {
          const s = ssrParts(n.raw);
          if (!s) return null;
          return {
            type: 'shadowsocksr', tag: n.name, server: n.host, server_port: Number(n.port),
            method: s.method, password: s.password,
            protocol: s.protocol, obfs: s.obfs,
          };
        }
        case 'tuic': {
          const t = tuicParts(n.raw);
          if (!t) return null;
          return {
            type: 'tuic', tag: n.name, server: n.host, server_port: Number(n.port),
            uuid: t.uuid, password: t.password,
            tls: { enabled: true, server_name: sni || n.host, insecure: true },
          };
        }
        default:
          return null;
      }
    }).filter(Boolean),
    { type: 'direct', tag: 'direct' },
  ],
  // final 必须指向真实存在的 outbound：首节点若是构造失败的协议，
  // 直接拿 nodes[0].name 会让 sing-box 起不来
  route: { final: '', auto_detect_interface: true },
};
// 首选第一个构造成功的节点；全都失败时退回 direct，保证配置可启动
singbox.route.final = singbox.outbounds.find((o) => o.tag !== 'direct')?.tag || 'direct';
await writeFile(join(ROOT, 'clients', 'singbox.json'), JSON.stringify(singbox, null, 2));

// ---------- 页面 ----------
const rows = nodes.slice(0, QR_N).map(
  (n, i) => {
    const geo = n.cc
      ? `<span class="geo" data-flag="${n.flag || ''}" data-zh="${n.countryZh || n.cc}" data-en="${n.countryEn || n.cc}">${n.flag ? n.flag + ' ' : ''}${n.countryZh || n.cc}</span>`
      : `<span class="geo dim">—</span>`;
    return `        <tr>
          <td class="idx">${String(i + 1).padStart(3, '0')}</td>
          <td><span class="tag ${n.proto}">${n.proto}</span></td>
          <td class="host">${geo} <span class="ip">${n.host}:${n.port}</span></td>
          <td class="lat">${n.verified === 'ok' ? `${n.latency} ms` : '—'}</td>
          <td data-status="${n.verified === 'ok' ? 'ok' : 'skip'}"><span class="${n.verified === 'ok' ? 'ok' : 'skip'}">${n.verified === 'ok' ? '已出网' : '未验证'}</span></td>
          <td><button class="qr-btn" data-qr="qr/node-${String(i + 1).padStart(3, '0')}.png">二维码</button></td>
        </tr>`;
  }
).join('\n');

// ---------- 内核下载区 ----------
// 只分发 update.yml 里锁死的那个版本；官方原始包直链，不转存。
// data/kernel.json 由 kernel.mjs 生成，缺失时整区隐藏，页面不留空壳标题。
const PF_ORDER = ['windows', 'win7', 'linux', 'macos', 'android', 'freebsd', 'openbsd'];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pfKey = (p) => 'pf' + p.charAt(0).toUpperCase() + p.slice(1);
const mb = (n) => (n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.ceil(n / 1024) + ' KB');

let kernel = null;
try {
  kernel = JSON.parse(await readFile(join(ROOT, 'data', 'kernel.json'), 'utf8'));
} catch {
  console.error('警告: 没有 data/kernel.json，页面内核区隐藏');
}

if (kernel && !Array.isArray(kernel.assets)) kernel = null;
if (kernel && !kernel.assets.length) kernel = null;

// 平台按固定顺序排，架构按包里自带的顺序（服务端已按 ARCHES 排好）
const kernGroups = [];
if (kernel) {
  for (const pf of PF_ORDER) {
    const list = kernel.assets.filter((a) => a.platform === pf);
    if (list.length) kernGroups.push([pf, list]);
  }
  for (const [pf, list] of Object.entries(
    kernel.assets.reduce((m, a) => ((m[a.platform] ||= []).push(a), m), {})
  )) {
    if (!PF_ORDER.includes(pf)) kernGroups.push([pf, list]);
  }
}

const kernTabId = (pf) => 'kern-panel-' + pf.replace(/[^a-z0-9]/gi, '');

const KERNEL_TABS = kernGroups
  .map(
    ([pf], i) => `      <button class="kern-tab" role="tab" id="kern-tab-${esc(pf)}" data-platform="${esc(pf)}"` +
      ` aria-controls="${kernTabId(pf)}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}"` +
      ` data-i18n="${pfKey(pf)}">${esc(pf)}</button>`
  )
  .join('\n');

const KERNEL_PANELS = kernGroups
  .map(
    ([pf, list], i) => `    <div class="kern-panel" role="tabpanel" id="${kernTabId(pf)}"` +
      ` aria-labelledby="kern-tab-${esc(pf)}"${i === 0 ? '' : ' hidden'}>\n` +
      list
        .map((a) => {
          const sum = esc(a.sha256 || '');
          return `      <div class="kern-row">` +
            `<span class="kern-arch">${esc(a.arch)}</span>` +
            `<span class="kern-sum" title="SHA-256 ${sum}">${sum ? 'SHA-256 ' + sum : '<span data-i18n="kernPending">SHA-256 待补</span>'}</span>` +
            `<span><a class="kern-dl" href="${esc(a.url)}" rel="nofollow">ZIP · ${mb(a.size || 0)}</a>` +
            (sum ? `<button class="kern-copy" data-sum="${sum}" data-done="0">复制</button>` : '') +
            `</span></div>`;
        })
        .join('\n') +
      '\n    </div>'
  )
  .join('\n');

// README 用一张平表就够：Markdown 里没有 tab，平台名用不翻译的原文。
// 整段做成占位符——Markdown 没有 hidden，缺数据时要连标题一起消失。
const KERNEL_ROWS_MD = kernGroups
  .flatMap(([pf, list]) =>
    list.map((a) => `| ${esc(pf)} | ${esc(a.arch)} | [${esc(a.name)}](${esc(a.url)}) | \`${esc(a.sha256 || '待补')}\` |`)
  )
  .join('\n');

// 「全部带官方 SHA-256」在有个别包缺 .dgst 时就不成立，导语和徽章都得跟着换说法。
// 无 kernel 数据时整个内核段不渲染，这些值只是占位，不能直接读 kernel.assets。
const kernTotal = kernel ? kernel.assets.length : 0;
const sumCount = kernel ? kernel.assets.filter((a) => a.sha256).length : 0;
const allSum = !!kernel && sumCount === kernTotal;
const sumClaimZh = allSum ? '全部带官方 SHA-256' : `${sumCount} / ${kernTotal} 个包带官方 SHA-256`;
const sumClaimEn = allSum
  ? 'all carrying an official SHA-256'
  : `only ${sumCount} of ${kernTotal} carrying an official SHA-256`;

// level 是标题的井号数：双语 README 的章节挂在 ## 中文 / ## English 之下，
// 用 ###；纯中文 README 的章节本身就是 ##，再套 ### 会把内核缩成「客户端」的子节。
const kernelSectionMd = (level, heading, intro, cols) =>
  !kernel || !KERNEL_ROWS_MD
    ? ''
    : `${'#'.repeat(level)} ${heading}\n\n${intro}\n\n| ${cols} |\n|---|---|---|---|\n${KERNEL_ROWS_MD}\n`;

const KERNEL_SECTION = kernel
  ? kernelSectionMd(
      3,
      `内核下载（Xray-core ${esc(kernel.tag || '')}）`,
      `本站每个节点都是这个内核真实拨号验证的，版本锁死、不跟 latest。官方原始包直链，${sumClaimZh}，下完先比对再解压。`,
      '平台 | 架构 | 包 | SHA-256'
    )
  : '';
const KERNEL_SECTION_ZH = kernel
  ? kernelSectionMd(
      2,
      `内核下载（Xray-core ${esc(kernel.tag || '')}）`,
      `本站每个节点都是这个内核真实拨号验证的，版本锁死、不跟 latest。官方原始包直链，${sumClaimZh}，下完先比对再解压。`,
      '平台 | 架构 | 包 | SHA-256'
    )
  : '';
const KERNEL_SECTION_EN = kernel
  ? kernelSectionMd(
      3,
      `Download the core (Xray-core ${esc(kernel.tag || '')})`,
      `Every node here was really dialled with this core. The version is pinned and never follows latest. Official original archives, ${sumClaimEn} — verify before unzipping.`,
      'Platform | Arch | Package | SHA-256'
    )
  : '';

// 徽章跟着实际校验值覆盖情况换状态，不能让页头顶着一句漂亮话、表格里却躺着「待补」。
const kernelSubs = kernel
  ? {
      KERNEL_HIDDEN: '',
      KERNEL_TAG: esc(kernel.tag || ''),
      KERNEL_PUB: kernel.published ? esc(kernel.published.slice(0, 10)) : '',
      KERNEL_COUNT: String(kernTotal),
      KERNEL_SUM_KEY: allSum ? 'kernelSumOk' : 'kernelSumPartial',
      KERNEL_SUM_CLASS: allSum ? ' ok' : '',
      // 徽章里前半截是计数、后半截是词条文案：计数跟着数据走，文案跟着语言走
      KERNEL_SUM_TEXT: allSum ? `${sumCount}` : `${sumCount} / ${kernTotal}`,
      KERNEL_SOURCE: esc(kernel.source || ''),
      KERNEL_TABS,
      KERNEL_PANELS,
      KERNEL_SECTION,
      KERNEL_SECTION_ZH,
      KERNEL_SECTION_EN,
    }
  : {
      KERNEL_HIDDEN: 'hidden',
      KERNEL_TAG: '',
      KERNEL_PUB: '',
      KERNEL_COUNT: '0',
      KERNEL_SUM_KEY: 'kernelSumOk',
      KERNEL_SUM_CLASS: ' ok',
      KERNEL_SUM_TEXT: '',
      KERNEL_SOURCE: '',
      KERNEL_TABS: '',
      KERNEL_PANELS: '',
      KERNEL_SECTION: '',
      KERNEL_SECTION_ZH: '',
      KERNEL_SECTION_EN: '',
    };

// ---------- 客户端安装包区 ----------
// 包由 clients.mjs 转存到本仓库自己的 release，页面只读 data/clients.json。
// 但本账号被风控时 github.com/<OWNER> 的 asset 直链同样 404，所以主链给上游
// 官方地址（2dust / clash-verge-rev 匿名可用），本仓库 release 只当备份。
// 文件仍是官方原包、不改名，校验值逐条列出。数据缺失时整区隐藏。
const CL_PF_ORDER = ['android', 'windows', 'macos', 'linux'];
const CL_HINT = {
  android: { zh: 'APK 直接装，认准 v2rayNG', en: 'side-load the APK (v2rayNG)' },
  windows: { zh: '装完用「添加订阅」导入', en: 'add the subscription after installing' },
  macos: { zh: '按芯片选：Apple 芯片选 arm64', en: 'pick by chip: arm64 for Apple silicon' },
  linux: { zh: 'deb 包，amd64', en: 'deb package, amd64' },
};

let clients = null;
try {
  clients = JSON.parse(await readFile(join(ROOT, 'data', 'clients.json'), 'utf8'));
} catch {
  console.error('警告: 没有 data/clients.json，页面安装包区隐藏');
}
if (clients && !Array.isArray(clients.apps)) clients = null;
if (clients) {
  clients.apps = clients.apps.filter((a) => a && Array.isArray(a.assets));
  clients.apps = clients.apps.filter((a) => a.assets.length);
  if (!clients.apps.length) clients = null;
}

const clRows = clients
  ? clients.apps.flatMap((a) => a.assets).sort(
      (x, y) => CL_PF_ORDER.indexOf(x.platform) - CL_PF_ORDER.indexOf(y.platform)
    )
  : [];
const clTotal = clRows.length;
const clSumCount = clRows.filter((a) => a.sha256).length;
const clAllSum = !!clients && clSumCount === clTotal;

// App 分组：每个 App 一块，块内按平台固定序
const CL_APPS = clients
  ? clients.apps
      .map((a) => {
        const rows = [...a.assets]
          .sort((x, y) => CL_PF_ORDER.indexOf(x.platform) - CL_PF_ORDER.indexOf(y.platform))
          .map((r) => {
            const sum = esc(r.sha256 || '');
            const hint = CL_HINT[r.platform] || { zh: '', en: '' };
            // 主按钮走上游官方直链，次链接指向本仓库 release：本账号被风控 404 时主按钮仍可用。
            const link = cliLinks(r.name, r.origin);
            return `      <div class="cli-row">` +
              `<span class="cli-pf"><span data-i18n="${esc(pfKey(r.platform))}">${esc(r.platform)}</span>` +
              (r.arch ? `<span class="cli-hint"> · ${esc(r.arch)}</span>` : '') +
              (hint.zh ? `<span class="cli-hint" data-hint-zh="${esc(hint.zh)}" data-hint-en="${esc(hint.en)}"> · ${esc(hint.zh)}</span>` : '') +
              `</span>` +
              `<span class="cli-sum" title="SHA-256 ${sum}">${sum ? 'SHA-256 ' + sum : '<span data-i18n="cliPending">SHA-256 待补</span>'}</span>` +
              `<span><a class="cli-dl" href="${esc(link.url)}" rel="nofollow">${r.platform === 'android' ? 'APK' : '<span data-i18n="cliDl">下载</span>'} · ${mb(r.size || 0)}</a>` +
              `<a class="cli-mirror" href="${esc(link.mirror)}" rel="nofollow" data-i18n="cliMirror">备份</a>` +
              (sum ? `<button class="cli-copy" data-sum="${sum}" data-label-key="cliCopy" data-copy-key="cliCopied" data-done="0">复制</button>` : '') +
              `</span></div>`;
          })
          .join('\n');
        return `    <div class="cli-app">\n` +
          `      <div class="cli-head"><span class="cli-name">${esc(a.label)}</span>` +
          `<span class="cli-ver">${esc(a.version || '')}</span>` +
          `<span class="cli-origin"><a href="${esc(a.upstream || '')}" rel="nofollow" data-i18n="cliOrigin">上游原页</a></span></div>\n` +
          rows +
          `\n    </div>`;
      })
      .join('\n')
  : '';

const clientSectionMd = (level, heading, intro, cols) =>
  !clients || !clTotal
    ? ''
    : `${'#'.repeat(level)} ${heading}\n\n${intro}\n\n| ${cols} |\n|---|---|---|---|\n${clients.apps
        .flatMap((a) => a.assets.map((r) => `| ${esc(a.label)} | ${esc(r.platform)} | [${esc(r.name)}](${esc(cliLinks(r.name, r.origin).url)}) | \`${esc(r.sha256 || '待补')}\` |`))
        .join('\n')}\n`;

const clClaimZh = clAllSum ? '全部带 SHA-256' : `${clSumCount} / ${clTotal} 个包带 SHA-256`;
const clClaimEn = clAllSum ? 'all carrying a SHA-256' : `only ${clSumCount} of ${clTotal} carrying a SHA-256`;

const CL_SECTION = clients
  ? clientSectionMd(3, '客户端安装包', `上游在国内经常拉不动，这里全部转存到本仓库的 release，官方原包不改名，${clClaimZh}；本账号的 GitHub 被风控打不开时，主链直接给上游官方地址，旁边「备份」才走本仓库。`, '客户端 | 平台 | 包 | SHA-256')
  : '';
const CL_SECTION_ZH = clients
  ? clientSectionMd(2, '客户端安装包', `上游在国内经常拉不动，这里全部转存到本仓库的 release，官方原包不改名，${clClaimZh}；本账号的 GitHub 被风控打不开时，主链直接给上游官方地址，旁边「备份」才走本仓库。`, '客户端 | 平台 | 包 | SHA-256')
  : '';
const CL_SECTION_EN = clients
  ? clientSectionMd(3, 'Client installers', `Upstream is often unreachable from mainland China, so every package is mirrored to this repo's release — official originals, renamed nowhere, ${clClaimEn}. When this account's GitHub is rate-limited, the main link points straight at the upstream original and only the backup goes through the mirror.`, 'Client | Platform | Package | SHA-256')
  : '';

const clientSubs = clients
  ? {
      CL_HIDDEN: '',
      CL_COUNT: String(clTotal),
      CL_SUM_KEY: clAllSum ? 'cliSumOk' : 'cliSumPartial',
      CL_SUM_CLASS: clAllSum ? ' ok' : '',
      CL_SUM_COUNT: clAllSum ? String(clTotal) : `${clSumCount} / ${clTotal}`,
      CL_RELEASE: esc(clients.release || ''),
      CL_APPS,
      CL_SECTION,
      CL_SECTION_ZH,
      CL_SECTION_EN,
    }
  : {
      CL_HIDDEN: 'hidden',
      CL_COUNT: '0',
      CL_SUM_KEY: 'cliSumOk',
      CL_SUM_CLASS: ' ok',
      CL_SUM_COUNT: '0',
      CL_RELEASE: '',
      CL_APPS: '',
      CL_SECTION: '',
      CL_SECTION_ZH: '',
      CL_SECTION_EN: '',
    };

// ---------- 页面 / README（模板在 tools/_page.part.html 与 tools/_readme*.part.md）----------
// 部件文件是纯文本 + %%占位符%%，改双语文案直接编辑部件，不用碰本文件。
const htmlTpl = await readFile(join(ROOT, 'tools', '_page.part.html'), 'utf8');
const readmeTpl = await readFile(join(ROOT, 'tools', '_readme.part.md'), 'utf8');
const readmeZhTpl = await readFile(join(ROOT, 'tools', '_readme-zh.part.md'), 'utf8');

const rowsQ = new Map();
for (const n of nodes) rowsQ.set(n.raw.split('#')[0], n);

const okText = hasVerify ? '已验证出网' : '节点';
const subs = {
  OK_COUNT: okCount,
  STAT_OK_KEY: hasVerify ? 'statOk' : 'statNodes',
  STAT_OK_TEXT: okText,
  FASTEST: fastest.latency,
  SKIP_COUNT: skipCount,
  SKIP_HIDDEN: hasVerify ? '' : 'hidden',
  HIDE_WHEN_NO_VERIFY: hasVerify ? '' : 'hidden',
  HIDE_WHEN_VERIFY: hasVerify ? 'hidden' : '',
  PROTO_COUNT: protos.length,
  NOW_UTC: new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(/\//g, '-').replace(', ', ' '),
  // 页面上的新鲜度条由浏览器按这个纪元自己算年龄，静态页也能保持「活的」
  PUB_EPOCH: PUB_EPOCH || '',
  // 发布戳缺失（历史仓库 / 首次运行）时整条隐藏，不显示一个假的「未知」
  FRESH_HIDDEN: PUB_EPOCH ? '' : 'hidden',
  QR_N: Math.min(QR_N, nodes.length),
  RAW,
  // 正文用站点地址，GitHub 那一路只作为备份链接摆在旁边
  SUB_ALL: SUBS.all.url,
  SUB_ALL_MIRROR: SUBS.all.mirror,
  SUB_BASE64: SUBS.base64.url,
  SUB_BASE64_MIRROR: SUBS.base64.mirror,
  SUB_BEST: SUBS.best.url,
  SUB_BEST_MIRROR: SUBS.best.mirror,
  SUB_VERIFIED: SUBS.verified.url,
  SUB_VERIFIED_MIRROR: SUBS.verified.mirror,
  OWNER,
  REPO,
  PAGES,
  OK_LINE_EN: hasVerify
    ? '- Verified online: **' + okCount + '**\n- Unverified (unsupported protocol / unreachable / over the quota): **' + skipCount + '**'
    : '- Nodes: **' + okCount + '**',
  PROTO_LINE_EN: protos.map((p) => p + ' ' + nodes.filter((n) => n.proto === p).length).join(' · '),
  // 内核区的显隐与表体；README 用的是 KERNEL_SECTION* 整段，不占 hidden
  ...kernelSubs,
  ...clientSubs,
};

function fill(tpl) {
  let out = tpl;
  for (const [k, v] of Object.entries(subs)) out = out.replaceAll('%%' + k + '%%', v);
  return out;
}

const html = fill(htmlTpl).replaceAll('%%ROWS%%', rows);
await writeFile(join(ROOT, 'index.html'), html);

// ---------- README ----------
// 中英两份走同一套替换；此前 README.zh-CN.md 是没人维护的死文件，
// 数据永远停在某个旧时间点，这里一起生成、一起发布。
const readmeSubs = (tpl) => fill(tpl)
  .replaceAll('%%OK_LINE%%', hasVerify
    ? '- 已验证出网：**' + okCount + '**\n- 未验证（协议不支持 / 连不通 / 超出验证名额）：**' + skipCount + '**'
    : '- 节点数：**' + okCount + '**')
  .replaceAll('%%FASTEST%%', fastest.latency)
  .replaceAll('%%PROTO_LINE%%', protos.map((p) => p + ' ' + nodes.filter((n) => n.proto === p).length).join(' · '))
  .replaceAll('%%NOW%%', new Date().toISOString().replace('T', ' ').slice(0, 19));

await writeFile(join(ROOT, 'README.md'), readmeSubs(readmeTpl));
await writeFile(join(ROOT, 'README.zh-CN.md'), readmeSubs(readmeZhTpl));

console.log(`exported ${nodes.length} nodes (source: ${source}), ${protos.length} protocols, QR ${Math.min(QR_N, nodes.length)}`);
console.log('files: sub/* qr/* clients/* index.html README.md README.zh-CN.md');
