#!/usr/bin/env node
/**
 * probe.mjs — 对 data/nodes.json 里的节点做 TCP 连通性探测，按延迟排序
 *
 * 只测 TCP 握手。TCP 通不代表能出网（可能有假节点/挂羊头的），
 * 但 TCP 不通的一定不能用，这层过滤能把 4911 条里的大半垃圾砍掉。
 *
 * 输出 data/checked.json，含 latency 字段，按延迟升序。
 * 参数：--limit=N 最多测多少条（默认 1200，按节点新鲜度随机抽样）
 */
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import net from 'node:net';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const IN = join(ROOT, 'data', 'nodes.json');
const OUT = join(ROOT, 'data', 'checked.json');

const CONCURRENCY = 64;
const TIMEOUT_MS = 2500;
const limitArg = process.argv.find((a) => a.startsWith('--limit='));
const LIMIT = limitArg ? Number(limitArg.split('=')[1]) : 1200;

const nodes = JSON.parse(await readFile(IN, 'utf8'));

/**
 * 按源轮转抽样。
 *
 * 原来的做法是全表打散后截断：名额按体积分配，一个有 1.7 万条垃圾的源能吃掉
 * 八成名额，而只有 71 条但真实可用率 44% 的源几乎抽不到 —— 结果就是「大源劣质，
 * 好源陪着饿死」。改成每个源轮流取一条，各源先均分名额；名额没用完（源太小）
 * 再回头补一轮，直到凑够 LIMIT。这样每个源都有代表，小源不再被淹没。
 */
const bySrc = new Map();
for (const n of nodes) {
  // 一个节点常被多个源同时收录，parse 会记全 srcs。原先只认单值 src，
  // 被大源抢走归属的源就等于永远分不到名额，看上去像整条线路失效。
  for (const k of n.srcs?.length ? n.srcs : [n.src || 'unknown']) {
    if (!bySrc.has(k)) bySrc.set(k, []);
    bySrc.get(k).push(n);
  }
}
// 每个源内部先打散，保证每轮抽到的不是固定那几条
for (const arr of bySrc.values()) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}
const queues = [...bySrc.values()].filter((a) => a.length);
const sample = [];

// 新加坡候选优先探测：免费源里 SG 节点数量少、又分散在多个源里，
// 纯轮询很容易一条都抽不到（18783 条抽 300 个，162 个 SG 只中 4 个）。
// 这里先把所有名字/URI 带新加坡标记的节点挑出来直接进样本，
// 给它们一次公平的验证机会（通不通由 TCP 探测和Xray验证说了算）。
const SG_PAT = /(singapore|新加坡|sg-|-sg|_sg|🇸🇬|\bsg\b)/i;
const isSgNode = (n) =>
  SG_PAT.test(String(n.name || '')) ||
  SG_PAT.test(String((n.raw || n.uri || '').slice(0, 200)));
const sgSeen = new Set();
let sgCount = 0;
for (const n of nodes) {
  if (sample.length >= LIMIT) break;
  if (!isSgNode(n)) continue;
  if (sgSeen.has(n.id) || picked.has(n.id)) continue;
  sgSeen.add(n.id);
  picked.add(n.id);
  sample.push(n);
  sgCount++;
}
if (sgCount) console.error(`新加坡优先进样本: ${sgCount} 条`);
// 一个节点现在可能挂在多个源的队列里，必须按 id 去重，否则同一节点
// 会被反复取到，白烧探测名额、还让 LIMIT 提前被重复项填满。
const picked = new Set();
while (sample.length < LIMIT) {
  let took = false;
  for (const q of queues) {
    if (sample.length >= LIMIT) break;
    // 队尾可能连续是已抽过的重复节点，跳过而不是让它占名额
    let n = null;
    while (q.length) {
      const cand = q.pop();
      if (!picked.has(cand.id)) {
        n = cand;
        break;
      }
    }
    if (!n) continue;
    picked.add(n.id);
    sample.push(n);
    took = true;
  }
  if (!took) break;
}

function probe(host, port) {
  return new Promise((resolve) => {
    const started = Date.now();
    const sock = new net.Socket();
    let done = false;
    const finish = (latency) => {
      if (done) return;
      done = true;
      sock.destroy();
      resolve(latency);
    };
    sock.setTimeout(TIMEOUT_MS);
    sock.once('connect', () => finish(Date.now() - started));
    sock.once('timeout', () => finish(null));
    sock.once('error', () => finish(null));
    sock.connect(Number(port), host);
  });
}

const alive = [];
let idx = 0;
let doneCount = 0;

async function worker() {
  while (idx < sample.length) {
    const node = sample[idx++];
    const latency = await probe(node.host, node.port);
    doneCount++;
    if (doneCount % 100 === 0) process.stderr.write(`  ${doneCount}/${sample.length}\n`);
    if (latency !== null) alive.push({ ...node, latency });
  }
}

await Promise.all(Array.from({ length: CONCURRENCY }, worker));

alive.sort((a, b) => a.latency - b.latency);
await writeFile(OUT, JSON.stringify(alive, null, 0));

const pct = ((alive.length / sample.length) * 100).toFixed(1);
console.log(`probed ${sample.length}, alive ${alive.length} (${pct}%)`);
if (!alive.length) {
  console.error('零存活节点');
  process.exit(1);
}
const byProto = alive.reduce((a, n) => ((a[n.proto] = (a[n.proto] || 0) + 1), a), {});
console.log('alive by protocol:', JSON.stringify(byProto));
console.log('best latency:', alive[0].latency, 'ms');
