#!/usr/bin/env node
/**
 * test-clash.mjs — clash.mjs 的回归测试
 *
 * 旧解析器只认流式 `- {name: x, type: ss}`，块式（`- name: x` 起头、字段在下几行）
 * 会把整条丢成空数组，而块式才是 Clash 最常见的导出格式。这里同时喂两种写法，
 * 断言都能解析出 URI，且传输层/安全层参数没被吞。
 */
import { clashToUris } from './clash.mjs';

const fail = [];
const check = (ok, msg) => {
  if (!ok) fail.push(msg);
};

// 块式：最常见写法，字段逐行缩进
const block = `proxies:
  - name: "block-ss"
    type: ss
    server: 1.2.3.4
    port: 8388
    cipher: aes-256-gcm
    password: pass1
  - name: "block-vless"
    type: vless
    server: 5.6.7.8
    port: 443
    uuid: 11111111-2222-3333-4444-555555555555
    network: ws
    servername: real.example.com
    ws-opts:
      path: /abc
      headers:
        Host: cdn.example.com
  - name: block-trojan
    type: trojan
    server: 9.9.9.9
    port: 443
    password: pw2
    sni: t.example.com
proxy-groups:
  - name: 自动选择
    type: url-test
    proxies: [block-ss]
rules:
  - GEOIP,CN,DIRECT
`;

const blockOut = clashToUris(block);
check(blockOut.length === 3, `块式应解析出 3 条，实际 ${blockOut.length}`);

const ss = blockOut.find((u) => u.startsWith('ss://'));
check(!!ss, '块式 ss 节点丢了');
check(ss && ss.includes('1.2.3.4:8388'), 'ss 节点地址不对');
check(ss && Buffer.from(ss.slice(5).split('@')[0], 'base64').toString('utf8') === 'aes-256-gcm:pass1',
  'ss 凭证没被正确编码');

const vless = blockOut.find((u) => u.startsWith('vless://'));
check(!!vless, '块式 vless 节点丢了');
check(vless && /type=ws/.test(vless), 'vless 丢了传输层 type');
check(vless && /path=%2Fabc/.test(vless), 'vless 丢了 ws path');
check(vless && /host=cdn\.example\.com/.test(vless), 'vless 丢了 Host 头');
check(vless && /security=tls/.test(vless), 'vless 丢了 TLS');

const trojan = blockOut.find((u) => u.startsWith('trojan://'));
check(!!trojan, '块式 trojan 节点丢了');
check(trojan && /sni=t\.example\.com/.test(trojan), 'trojan 丢了 sni');

// proxy-groups / rules 不能被当成节点
check(!blockOut.some((u) => u.includes('%E8%87%AA%E5%8A%A8%E9%80%89%E6%8B%A9')), 'proxy-groups 被当成节点');
check(!blockOut.some((u) => u.includes('GEOIP')), 'rules 被当成节点');

// 流式写法仍要能用
const flow = 'proxies:\n  - {name: flow-ss, type: ss, server: 7.7.7.7, port: 8388, cipher: aes-128-gcm, password: p}\n';
const flowOut = clashToUris(flow);
check(flowOut.length === 1, `流式应解析出 1 条，实际 ${flowOut.length}`);
check(flowOut[0]?.includes('7.7.7.7:8388'), '流式节点地址不对');

if (fail.length) {
  console.error('失败：');
  for (const f of fail) console.error('  - ' + f);
  process.exit(1);
}
console.log(`clash 解析测试通过（块式 ${blockOut.length} 条、流式 ${flowOut.length} 条）`);
