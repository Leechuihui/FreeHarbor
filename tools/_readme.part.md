<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/brand/hero-dark.svg">
  <img src="assets/brand/hero-light.svg" width="100%" alt="FreeHarbor 自由港 —— 永久免费、每三小时自动刷新的已验证节点订阅">
</picture>

<br>

[![Live Site](https://img.shields.io/badge/LIVE-leechuihui.github.io%2FFreeHarbor-1C2A23?style=flat-square&labelColor=B48C4F)](%%PAGES%%)
[![Auto update](https://img.shields.io/badge/AUTO--UPDATE-every_3_hours-1C2A23?style=flat-square&labelColor=B48C4F)](#刷新节律)
[![Egress verified](https://img.shields.io/badge/EGRESS-verified_by_xray-1C2A23?style=flat-square&labelColor=B48C4F)](#节点账簿)
[![License](https://img.shields.io/badge/LICENSE-MIT-1C2A23?style=flat-square&labelColor=B48C4F)](LICENSE)

**[简体中文](#中文)** &nbsp;·&nbsp; [English](#english) &nbsp;·&nbsp; [在线页面](%%PAGES%%) &nbsp;·&nbsp; [已验证订阅](%%SUB_VERIFIED%%)

</div>

<img src="assets/brand/divider.svg" width="100%" alt="">

## 中文

<p align="center"><sub>Ⅰ &nbsp;·&nbsp; 港 口 简 志</sub></p>

### 港口简志

**FreeHarbor / The Free Port** —— 永久免费、自动更新的 VPN 节点订阅港。只做四件事：抓取公开免费节点、逐个真实拨号验证、按延迟排出一张干净的名单、生成订阅与二维码。抓取与出网验证跑在自有 VPS；站点与订阅发布到 GitHub Pages，避免自建域名超时。

<img src="assets/brand/triptych.svg" width="100%" alt="每三小时自动刷新 · 真实出网验证 · 中英双语">

|  |  |
|:--|:--|
| **在线页面** | [leechuihui.github.io/FreeHarbor](%%PAGES%%) |
| **刷新节律** | 每 3 小时，抓取验证在自有 VPS，站点发布到 GitHub Pages |
| **出网验证** | 每个节点经 Xray-core 真实拨号后才上榜 |
| **运行成本** | 一台自有 VPS + 公开源，无额外服务支出 |
| **发布规模** | 每轮只保留延迟最低的 **40 条**已出网节点 |

> 页面顶部有一条新鲜度细线，按最近一次成功发布的时刻计算：绿色=新鲜，黄色=开始变旧，红色=该换客户端配置了。数据超过 8 小时没更新，细线会停在红色，提醒该更新接入配置了。

<img src="assets/brand/divider.svg" width="100%" alt="">

<p align="center"><sub>Ⅱ &nbsp;·&nbsp; 一 键 订 阅</sub></p>

### 一键订阅

**已验证出网 · 推荐**（不会有导入即失效的节点）

```
%%SUB_VERIFIED%%
```

If it is unreachable, use the GitHub backup: `%%SUB_VERIFIED_MIRROR%%`

**全部节点 · 明文**

```
%%SUB_ALL%%
```

If it is unreachable, use the GitHub backup: `%%SUB_ALL_MIRROR%%`

**全部节点 · Base64**（v2rayN / Shadowrocket 兼容更好）

```
%%SUB_BASE64%%
```

If it is unreachable, use the GitHub backup: `%%SUB_BASE64_MIRROR%%`

**最快 40 条**

```
%%SUB_BEST%%
```

If it is unreachable, use the GitHub backup: `%%SUB_BEST_MIRROR%%`

<img src="assets/brand/divider.svg" width="100%" alt="">

<p align="center"><sub>Ⅲ &nbsp;·&nbsp; 图 文 教 程</sub></p>

### 使用教程

|  |  |
|:--:|:--:|
| <img src="assets/guide-android-zh.png" width="420" alt="Android 中文教程"> | <img src="assets/guide-ios-zh.png" width="420" alt="iPhone / iPad 中文教程"> |
| <sub><b>ANDROID</b> &nbsp;·&nbsp; v2rayNG</sub> | <sub><b>IPHONE / IPAD</b> &nbsp;·&nbsp; Shadowrocket</sub> |
| <img src="assets/guide-windows-zh.png" width="420" alt="Windows 中文教程"> | <img src="assets/guide-mac-zh.png" width="420" alt="macOS 中文教程"> |
| <sub><b>WINDOWS</b> &nbsp;·&nbsp; v2rayN</sub> | <sub><b>MACOS</b> &nbsp;·&nbsp; Clash Verge Rev</sub> |

<img src="assets/brand/divider.svg" width="100%" alt="">

<p align="center"><sub>Ⅳ &nbsp;·&nbsp; 客 户 端</sub></p>

### 客户端

| 平台 | 客户端 | 接入方式 |
|:--|:--|:--|
| Android | [v2rayNG](https://github.com/2dust/v2rayNG/releases/latest) | 扫码 / 订阅 |
| Windows | [v2rayN](https://github.com/2dust/v2rayN/releases/latest) | 订阅 |
| iOS / macOS | [Shadowrocket](https://apps.apple.com/app/shadowrocket/id932747118) | 扫码 |
| 桌面 GUI | [Clash Verge Rev](https://github.com/clash-verge-rev/clash-verge-rev/releases/latest) | 导入 [clash.yaml](clients/clash.yaml) |
| 全平台 CLI | [sing-box](https://github.com/SagerNet/sing-box/releases/latest) | 导入 [singbox.json](clients/singbox.json) |

%%CL_SECTION%%

%%KERNEL_SECTION%%

<img src="assets/brand/divider.svg" width="100%" alt="">

<p align="center"><sub>Ⅴ &nbsp;·&nbsp; 节 点 账 簿</sub></p>

### 节点账簿

%%OK_LINE%%
- 最快延迟：**%%FASTEST%% ms**
- 协议分布：%%PROTO_LINE%%
- 更新时间：%%NOW%% UTC

<img src="assets/brand/divider.svg" width="100%" alt="">

<p align="center"><sub>Ⅵ &nbsp;·&nbsp; 工 作 台</sub></p>

### 工作台

七个 Node 脚本（纯标准库 + `qrcode`），外加两个 Python 辅助脚本：教程图出自 `tools/guides.py`（Pillow），宣传图出自 `tools/brand.py`（只吐 SVG，不装依赖）。

```bash
npm install
node tools/fetch.mjs      # 抓取 tools/sources.txt 里的上游源 → data/raw/
node tools/parse.mjs      # 解析、去重、过滤私网/坏端口 → data/nodes.json
node tools/probe.mjs      # TCP 探测存活 → data/checked.json
node tools/verify.mjs     # 经每个节点真实出网 → data/verified.json
node tools/kernel.mjs     # pinned core version → data/kernel.json (links + SHA-256)
node tools/clients.mjs    # mirror official client installers to this repo's release → data/clients.json (links + SHA-256)
node tools/export.mjs     # 生成订阅、二维码、客户端配置、页面、README
python3 tools/guides.py   # 重新生成双语教程图 → assets/
python3 tools/brand.py    # 重新生成宣传图 → assets/brand/
```

要加自己的源，往 `tools/sources.txt` 追加一行 URL 就行，支持明文列表、base64 订阅、Clash YAML 三种格式。

<img src="assets/brand/divider.svg" width="100%" alt="">

<p align="center"><sub>Ⅶ &nbsp;·&nbsp; 登 船 须 知</sub></p>

### 登船须知

节点来自公开免费源，稳定性不保证。通过验证只代表当下这一刻能出网。**别拿它传敏感数据。**

hysteria2 / tuic / ssr 无法用 xray 验证，Shadowsocks 则是 xray 26 起整个移除，这几类原样保留并排在末尾。

<div align="center">
<img src="assets/brand/quote.svg" width="92%" alt="港不记舟，只留灯">
</div>

<p align="center"><sub>Ⅷ &nbsp;·&nbsp; 星 标 与 同 行</sub></p>

### 星标历史

如果这个项目为你节省了时间，欢迎点一个 Star ⭐ —— 这能让更多人找到免费、已验证的节点。

[![Star History Chart](https://api.star-history.com/svg?repos=Leechuihui/FreeHarbor&type=Date)](https://star-history.com/#Leechuihui/FreeHarbor&Date)

### 相关项目

- [v2rayNG](https://github.com/2dust/v2rayNG) · [v2rayN](https://github.com/2dust/v2rayN) —— 本站订阅所测试使用的客户端
- [sing-box](https://github.com/SagerNet/sing-box) —— 通用代理平台
- [Xray-core](https://github.com/XTLS/Xray-core) —— 出网验证背后的验证引擎

### 订阅更新（RSS）

**已验证订阅：** %%PAGES%%sub/verified.txt

[订阅源全文（含未验证）](%%PAGES%%sub/all.txt) · [RSS feed](%%PAGES%%sub/all.txt)

<img src="assets/brand/divider.svg" width="100%" alt="">

## English

<p align="center"><sub>Ⅰ &nbsp;·&nbsp; THE PORT</sub></p>

### The port

**FreeHarbor / The Free Port** — a permanently free, auto-updating VPN node subscription harbour. It does four things: scrape public free nodes, dial each one for real, keep a clean list sorted by latency, and publish subscriptions plus QR codes. A cron job on our own VPS runs the whole thing every three hours.

|  |  |
|:--|:--|
| **Live page** | [leechuihui.github.io/FreeHarbor](%%PAGES%%) |
| **Cadence** | every 3 hours, by cron on our own VPS |
| **Egress check** | every node is dialled through Xray-core before it may board |
| **Cost** | one small VPS, public sources, no extra services |
| **Pool** | only the **20** lowest-latency verified nodes are published |

> The thin freshness bar at the top of the page follows the last successful publish: green = fresh, amber = ageing, red = time to re-import. If the data goes eight hours without an update, the freshness bar stays red to remind you to refresh your client config.

<img src="assets/brand/divider.svg" width="100%" alt="">

<p align="center"><sub>Ⅱ &nbsp;·&nbsp; SUBSCRIPTIONS</sub></p>

### One-tap subscription

**Verified egress only** (recommended — nothing that dies on import)

```
%%SUB_VERIFIED%%
```

If it is unreachable, use the GitHub backup: `%%SUB_VERIFIED_MIRROR%%`

**Everything, plain text**

```
%%SUB_ALL%%
```

If it is unreachable, use the GitHub backup: `%%SUB_ALL_MIRROR%%`

**Everything, Base64** (better compatibility with v2rayN / Shadowrocket)

```
%%SUB_BASE64%%
```

If it is unreachable, use the GitHub backup: `%%SUB_BASE64_MIRROR%%`

**The fastest twenty**

```
%%SUB_BEST%%
```

If it is unreachable, use the GitHub backup: `%%SUB_BEST_MIRROR%%`

<img src="assets/brand/divider.svg" width="100%" alt="">

<p align="center"><sub>Ⅲ &nbsp;·&nbsp; GUIDES</sub></p>

### Step-by-step guides

|  |  |
|:--:|:--:|
| <img src="assets/guide-android-en.png" width="420" alt="Android guide"> | <img src="assets/guide-ios-en.png" width="420" alt="iPhone / iPad guide"> |
| <sub><b>ANDROID</b> &nbsp;·&nbsp; v2rayNG</sub> | <sub><b>IPHONE / IPAD</b> &nbsp;·&nbsp; Shadowrocket</sub> |
| <img src="assets/guide-windows-en.png" width="420" alt="Windows guide"> | <img src="assets/guide-mac-en.png" width="420" alt="macOS guide"> |
| <sub><b>WINDOWS</b> &nbsp;·&nbsp; v2rayN</sub> | <sub><b>MACOS</b> &nbsp;·&nbsp; Clash Verge Rev</sub> |

<img src="assets/brand/divider.svg" width="100%" alt="">

<p align="center"><sub>Ⅳ &nbsp;·&nbsp; CLIENTS</sub></p>

### Clients

| Platform | Client | How |
|:--|:--|:--|
| Android | [v2rayNG](https://github.com/2dust/v2rayNG/releases/latest) | Scan / subscribe |
| Windows | [v2rayN](https://github.com/2dust/v2rayN/releases/latest) | Subscribe |
| iOS / macOS | [Shadowrocket](https://apps.apple.com/app/shadowrocket/id932747118) | Scan |
| Desktop GUI | [Clash Verge Rev](https://github.com/clash-verge-rev/clash-verge-rev/releases/latest) | Import [clash.yaml](clients/clash.yaml) |
| CLI, all platforms | [sing-box](https://github.com/SagerNet/sing-box/releases/latest) | Import [singbox.json](clients/singbox.json) |

%%CL_SECTION_EN%%

%%KERNEL_SECTION_EN%%

<img src="assets/brand/divider.svg" width="100%" alt="">

<p align="center"><sub>Ⅴ &nbsp;·&nbsp; THE LEDGER</sub></p>

### Current nodes

%%OK_LINE_EN%%
- Fastest latency: **%%FASTEST%% ms**
- By protocol: %%PROTO_LINE_EN%%
- Updated: %%NOW%% UTC

<img src="assets/brand/divider.svg" width="100%" alt="">

<p align="center"><sub>Ⅵ &nbsp;·&nbsp; THE WORKSHOP</sub></p>

### Tooling

Seven Node scripts on the standard library plus `qrcode`, and two Python helpers: guide images from `tools/guides.py` (Pillow), promotional plates from `tools/brand.py` (plain SVG, no dependencies).

```bash
npm install
node tools/fetch.mjs      # scrape upstream sources from tools/sources.txt → data/raw/
node tools/parse.mjs      # parse, dedupe, drop private/broken → data/nodes.json
node tools/probe.mjs      # TCP reachability → data/checked.json
node tools/verify.mjs     # real egress check per node → data/verified.json
node tools/kernel.mjs     # pinned core version → data/kernel.json (links + SHA-256)
node tools/export.mjs     # subscriptions, QR codes, client configs, page, README
python3 tools/guides.py   # regenerate bilingual guide images → assets/
python3 tools/brand.py    # regenerate promotional plates → assets/brand/
```

To add a source, append one URL per line to `tools/sources.txt`. Plain lists, base64 subscriptions and Clash YAML are all accepted.

<img src="assets/brand/divider.svg" width="100%" alt="">

<p align="center"><sub>Ⅶ &nbsp;·&nbsp; FINE PRINT</sub></p>

### Notes

Nodes come from public free sources; stability is not guaranteed. A passed verification only means the node worked at that moment. **Do not send sensitive data through them.**

hysteria2 / tuic / ssr cannot be verified with xray, and Shadowsocks was removed entirely in xray 26. Those are kept as-is and sorted last.

<p align="center"><sub>Ⅷ &nbsp;·&nbsp; STAR &amp; KIN</sub></p>

### Star history

If this project saved you time, consider giving it a star ⭐ — it helps others find free, verified nodes.

[![Star History Chart](https://api.star-history.com/svg?repos=Leechuihui/FreeHarbor&type=Date)](https://star-history.com/#Leechuihui/FreeHarbor&Date)

### Related

- [v2rayNG](https://github.com/2dust/v2rayNG) · [v2rayN](https://github.com/2dust/v2rayN) — the clients this site's subscriptions are tested with
- [sing-box](https://github.com/SagerNet/sing-box) — universal proxy platform
- [Xray-core](https://github.com/XTLS/Xray-core) — the verification engine behind egress checks

### Subscriptions (RSS)

**Verified subscription:** %%PAGES%%sub/verified.txt

[Full subscription (unverified included)](%%PAGES%%sub/all.txt) · [RSS feed](%%PAGES%%sub/all.txt)

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/brand/footer-dark.svg">
  <img src="assets/brand/footer-light.svg" width="100%" alt="愿风常顺，愿网常通">
</picture>

</div>
