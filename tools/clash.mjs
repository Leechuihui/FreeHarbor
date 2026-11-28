#!/usr/bin/env node
/**
 * clash.mjs — Clash YAML → 协议 URI
 *
 * 从 fetch.mjs 抽出，便于用 fixture 单测（fetch.mjs 顶层会真跑网络）。
 * 只做够用的字段映射，不求覆盖全部。
 */

/** 去掉成对的包裹引号，别把引号带进值里 */
const unquote = (s) => {
  const t = s.trim();
  if (t.length >= 2 && ((t[0] === '"' && t.at(-1) === '"') || (t[0] === "'" && t.at(-1) === "'"))) {
    return t.slice(1, -1);
  }
  return t;
};

/** 按顶层逗号切分流式映射，跳过引号/括号内的逗号 */
function splitTopLevel(s) {
  const parts = [];
  let depth = 0;
  let quote = null;
  let buf = '';
  for (const ch of s) {
    if (quote) {
      if (ch === quote) quote = null;
      buf += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      buf += ch;
    } else if (ch === '{' || ch === '[') {
      depth += 1;
      buf += ch;
    } else if (ch === '}' || ch === ']') {
      depth -= 1;
      buf += ch;
    } else if (ch === ',' && depth === 0) {
      parts.push(buf);
      buf = '';
    } else {
      buf += ch;
    }
  }
  if (buf.trim()) parts.push(buf);
  return parts;
}

/**
 * Clash 的 proxies 列表有两种写法：流式 `- {name: x, type: ss, ...}` 与块式
 * （`- name: x` 起头，其余字段在下面几行）。只认流式会让块式整段解析成空，
 * 而块式才是 Clash 最常见的导出格式，这里两种都按缩进层级收。
 */
export function clashToUris(yamlText) {
  const out = [];
  const lines = yamlText.split(/\r?\n/);

  /** 收一条：字段齐了才转 URI，proxy-groups 之类缺 server/port 的自然被丢掉 */
  const flush = (cur) => {
    const type = String(cur.type || '').toLowerCase();
    const server = cur.server;
    const port = cur.port;
    if (!type || !server || !port) return;
    const ps = encodeURIComponent(cur.name || `${server}:${port}`);
    const net = String(cur.network || 'tcp').toLowerCase();
    const sec = String(cur.security || '').toLowerCase();
    // Clash 里 vless/trojan/hysteria2 默认走 TLS；显式 tls:false 或 security:none 才降级明文
    const tlsExplicit = String(cur.tls ?? '').toLowerCase();
    const tlsDefault = ['vless', 'trojan', 'hysteria2'].includes(type);
    const tls =
      tlsExplicit === 'true' ||
      (tlsExplicit !== 'false' && sec !== 'none' && (sec === 'tls' || sec === 'reality' || tlsDefault));
    // ws 的 Host 头常被写成真实域名，同时兼作 SNI
    const hostHeader = cur['ws-opts.headers.Host'] || cur.servername || cur.sni || '';
    const sni = hostHeader || server;
    const path = cur['ws-opts.path'] || cur['grpc-opts.grpc-service-name'] || '/';

    /** 传输层 + 安全层参数，vless / trojan 共用 */
    const transportQuery = (q) => {
      if (net && net !== 'tcp') {
        q.set('type', net);
        q.set('path', path);
        q.set('host', hostHeader || sni);
      }
      if (sec === 'reality') {
        q.set('security', 'reality');
        q.set('sni', sni);
        q.set('pbk', cur['reality-opts.public-key'] || '');
        q.set('sid', cur['reality-opts.short-id'] || '');
        q.set('fp', cur['client-fingerprint'] || 'chrome');
      } else if (tls) {
        q.set('security', 'tls');
        q.set('sni', sni);
        q.set('allowInsecure', '1');
      }
      return q;
    };

    try {
      if (type === 'ss' && cur.cipher && cur.password) {
        const userinfo = Buffer.from(`${cur.cipher}:${cur.password}`).toString('base64url');
        out.push(`ss://${userinfo}@${server}:${port}#${ps}`);
      } else if (type === 'trojan' && cur.password) {
        const q = transportQuery(new URLSearchParams());
        if (!q.has('security')) {
          q.set('security', 'tls');
          q.set('sni', sni);
          q.set('allowInsecure', '1');
        }
        out.push(`trojan://${encodeURIComponent(cur.password)}@${server}:${port}?${q}#${ps}`);
      } else if (type === 'vless' && cur.uuid) {
        const q = transportQuery(new URLSearchParams({ encryption: 'none' }));
        out.push(`vless://${cur.uuid}@${server}:${port}?${q}#${ps}`);
      } else if (type === 'vmess' && cur.uuid) {
        const o = {
          v: '2', ps: cur.name || '', add: server, port: String(port), id: cur.uuid,
          aid: String(cur.alterId || 0), net, type: 'none', host: hostHeader || sni,
          path, tls: tls ? 'tls' : '',
        };
        out.push(`vmess://${Buffer.from(JSON.stringify(o)).toString('base64')}`);
      } else if (type === 'hysteria2' && cur.password) {
        const q = new URLSearchParams({ sni, insecure: '1' });
        out.push(`hysteria2://${encodeURIComponent(cur.password)}@${server}:${port}?${q}#${ps}`);
      } else if (type === 'tuic' && cur.uuid) {
        const q = new URLSearchParams({ sni, allow_insecure: '1' });
        out.push(`tuic://${cur.uuid}:${encodeURIComponent(cur.password || '')}@${server}:${port}?${q}#${ps}`);
      }
    } catch {
      /* 单条坏掉不影响整段 */
    }
  };

  let cur = null;
  let entryIndent = -1;
  const stack = []; // [{ indent, path }]，块式嵌套键的层级

  for (const raw of lines) {
    if (!raw.trim() || /^\s*#/.test(raw)) continue;
    const indent = raw.match(/^\s*/)[0].length;
    const trimmed = raw.trim();

    if (/^-\s/.test(trimmed)) {
      if (cur) flush(cur);
      cur = {};
      stack.length = 0;
      entryIndent = indent;
      const rest = trimmed.replace(/^-\s*/, '');
      if (rest.startsWith('{')) {
        // 流式写法：整条在同一行，直接展开
        const inner = rest.replace(/^\{/, '').replace(/\}\s*$/, '');
        for (const part of splitTopLevel(inner)) {
          const i = part.indexOf(':');
          if (i <= 0) continue;
          const k = part.slice(0, i).trim();
          if (k) cur[k] = unquote(part.slice(i + 1));
        }
        continue;
      }
      const i = rest.indexOf(':');
      if (i > 0) {
        const k = rest.slice(0, i).trim();
        const v = unquote(rest.slice(i + 1));
        if (v) cur[k] = v;
        else stack.push({ indent, path: [k] });
      }
      continue;
    }

    if (!cur) continue;
    // 缩进回到条目层或更浅 → 当前条目结束
    if (indent <= entryIndent) {
      flush(cur);
      cur = null;
      stack.length = 0;
      continue;
    }

    const i = trimmed.indexOf(':');
    if (i <= 0) continue;
    const k = trimmed.slice(0, i).trim();
    const v = unquote(trimmed.slice(i + 1));

    while (stack.length && stack.at(-1).indent >= indent) stack.pop();
    const path = [...(stack.at(-1)?.path || []), k];

    if (v) cur[path.join('.')] = v;
    else stack.push({ indent, path });
  }
  if (cur) flush(cur);
  return out;
}
