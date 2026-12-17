<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/brand/hero-dark.svg">
  <img src="assets/brand/hero-light.svg" width="100%" alt="FreeHarbor 自由港 —— 永久免费、每三小时自动刷新的已验证节点订阅">
</picture>

<br>

[![Live Site](https://img.shields.io/badge/LIVE-leechuihui.github.io%2FFreeHarbor-1C2A23?style=flat-square&labelColor=B48C4F)](https://leechuihui.github.io/FreeHarbor/)
[![Auto update](https://img.shields.io/badge/AUTO--UPDATE-every_3_hours-1C2A23?style=flat-square&labelColor=B48C4F)](#刷新节律)
[![Egress verified](https://img.shields.io/badge/EGRESS-verified_by_xray-1C2A23?style=flat-square&labelColor=B48C4F)](#节点账簿)
[![License](https://img.shields.io/badge/LICENSE-MIT-1C2A23?style=flat-square&labelColor=B48C4F)](LICENSE)

**[简体中文](#中文)** &nbsp;·&nbsp; [English](#english) &nbsp;·&nbsp; [在线页面](https://leechuihui.github.io/FreeHarbor/) &nbsp;·&nbsp; [已验证订阅](https://leechuihui.github.io/FreeHarbor/sub/verified.txt)

</div>

<img src="assets/brand/divider.svg" width="100%" alt="">

## 中文

<p align="center"><sub>Ⅰ &nbsp;·&nbsp; 港 口 简 志</sub></p>

### 港口简志

**FreeHarbor / The Free Port** —— 永久免费、自动更新的 VPN 节点订阅港。只做四件事：抓取公开免费节点、逐个真实拨号验证、按延迟排出一张干净的名单、生成订阅与二维码。抓取与出网验证跑在自有 VPS；站点与订阅发布到 GitHub Pages，避免自建域名超时。

<img src="assets/brand/triptych.svg" width="100%" alt="每三小时自动刷新 · 真实出网验证 · 中英双语">

|  |  |
|:--|:--|
| **在线页面** | [leechuihui.github.io/FreeHarbor](https://leechuihui.github.io/FreeHarbor/) |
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
https://leechuihui.github.io/FreeHarbor/sub/verified.txt
```

If it is unreachable, use the GitHub backup: `https://raw.githubusercontent.com/Leechuihui/FreeHarbor/main/sub/verified.txt`

**全部节点 · 明文**

```
https://leechuihui.github.io/FreeHarbor/sub/all.txt
```

If it is unreachable, use the GitHub backup: `https://raw.githubusercontent.com/Leechuihui/FreeHarbor/main/sub/all.txt`

**全部节点 · Base64**（v2rayN / Shadowrocket 兼容更好）

```
https://leechuihui.github.io/FreeHarbor/sub/all.base64.txt
```

If it is unreachable, use the GitHub backup: `https://raw.githubusercontent.com/Leechuihui/FreeHarbor/main/sub/all.base64.txt`

**最快 40 条**

```
https://leechuihui.github.io/FreeHarbor/sub/best.txt
```

If it is unreachable, use the GitHub backup: `https://raw.githubusercontent.com/Leechuihui/FreeHarbor/main/sub/best.txt`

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

### 客户端安装包

上游在国内经常拉不动，这里全部转存到本仓库的 release，官方原包不改名，全部带 SHA-256；本账号的 GitHub 被风控打不开时，主链直接给上游官方地址，旁边「备份」才走本仓库。

| 客户端 | 平台 | 包 | SHA-256 |
|---|---|---|---|
| v2rayNG | android | [v2rayNG_2.3.15-fdroid_universal.apk](https://github.com/2dust/v2rayNG/releases/download/2.3.15/v2rayNG_2.3.15-fdroid_universal.apk) | `db42c51aa83f2bb31011adc6118fe9826ab3f395e502c928f00f553a993bbd80` |
| v2rayN | windows | [v2rayN-windows-64.zip](https://github.com/2dust/v2rayN/releases/download/7.25.6/v2rayN-windows-64.zip) | `9b94718c2a214a246b04dec84b9a27f1f0ced8489c2dd25eb80a0fbb806bd13f` |
| Clash Verge Rev | windows | [Clash.Verge_2.6.0_x64-setup.exe](https://github.com/clash-verge-rev/clash-verge-rev/releases/download/v2.6.0/Clash.Verge_2.6.0_x64-setup.exe) | `11c0acb973993910d49c85a6f8d3039372f4c88ddb64417005afc056656e93c0` |
| Clash Verge Rev | macos | [Clash.Verge_2.6.0_x64.dmg](https://github.com/clash-verge-rev/clash-verge-rev/releases/download/v2.6.0/Clash.Verge_2.6.0_x64.dmg) | `bae56dc12ee370f5ed1871fe84dc9fba0a77b13edf75aaf367f0b9811baf57b5` |
| Clash Verge Rev | macos | [Clash.Verge_2.6.0_aarch64.dmg](https://github.com/clash-verge-rev/clash-verge-rev/releases/download/v2.6.0/Clash.Verge_2.6.0_aarch64.dmg) | `e0360833025103b036bd9b2f3480290f977046139e97f82926602da943c13bd4` |
| Clash Verge Rev | linux | [Clash.Verge_2.6.0_amd64.deb](https://github.com/clash-verge-rev/clash-verge-rev/releases/download/v2.6.0/Clash.Verge_2.6.0_amd64.deb) | `0b2f77abbb1fd0c4bbf9069b5caa537e43fc78511175da7fbfc6de6de3d46e6d` |


### 内核下载（Xray-core v26.11.9）

本站每个节点都是这个内核真实拨号验证的，版本锁死、不跟 latest。官方原始包直链，全部带官方 SHA-256，下完先比对再解压。

| 平台 | 架构 | 包 | SHA-256 |
|---|---|---|---|
| windows | 64 | [Xray-windows-64.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-windows-64.zip) | `1262522266337b824f07beb8e1375786b437683b3890105469088f8e17e0a69d` |
| windows | 32 | [Xray-windows-32.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-windows-32.zip) | `a5b6d456688612b678d2d528626d192972c96e645ae4e1e7fbb2566421f60bce` |
| windows | arm64-v8a | [Xray-windows-arm64-v8a.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-windows-arm64-v8a.zip) | `9fdd48ff890e54ffdc37f92df9037c940fe4d4f914755b70cc644b97e9678a83` |
| win7 | 64 | [Xray-win7-64.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-win7-64.zip) | `df87ef380c58d3e2286b4e49834f4b6a4819a8155ebf9124b4610b0d8148af7e` |
| win7 | 32 | [Xray-win7-32.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-win7-32.zip) | `48a8b160a0f45d21bd56aa81d74c2420758fa72abac75b4b6faf45767c5ef48f` |
| linux | 64 | [Xray-linux-64.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-linux-64.zip) | `b651f7e1d9966ee2c1b1ee1bf8b52c72771824d3065dce96bbc8bcc19ed95f82` |
| linux | 32 | [Xray-linux-32.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-linux-32.zip) | `225343a01db48e23c1d3091e7fa45971b0d12c20943927846a4a87da374e384d` |
| linux | arm64-v8a | [Xray-linux-arm64-v8a.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-linux-arm64-v8a.zip) | `64ed6858982a7f5eb85d88b811089063bd4f17561f4c8f44e0f1dc8e6f6430be` |
| linux | arm32-v7a | [Xray-linux-arm32-v7a.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-linux-arm32-v7a.zip) | `19c51e08a6562705fb1cb032a84fd87df21d7e27b194f035be7e754dbe3a97b3` |
| linux | arm32-v6 | [Xray-linux-arm32-v6.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-linux-arm32-v6.zip) | `955be2b84854ba566b2afc6c20186967e5a0ce7b2078e0f4e9a99e3aac662f38` |
| linux | arm32-v5 | [Xray-linux-arm32-v5.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-linux-arm32-v5.zip) | `b6c0ace0208f57a7dfbdd5320566ec92b84d276bdc0d911a239bbc3433e84612` |
| linux | loong64 | [Xray-linux-loong64.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-linux-loong64.zip) | `00b1f594b2199df13e55a4e5fda1b468353c0c2d3efbe18ea3b08de29611586b` |
| linux | riscv64 | [Xray-linux-riscv64.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-linux-riscv64.zip) | `296884b8601ee95dba31e6664c6121d80e33697382a1f564f05b028e61601a84` |
| linux | mips64le | [Xray-linux-mips64le.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-linux-mips64le.zip) | `bc84f436a76c429e5bab46ef0c2338ee67d049ec5f9b7676611ead2bc0276f77` |
| linux | mips64 | [Xray-linux-mips64.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-linux-mips64.zip) | `5dfa670184e3174e9d1a585116c2abff9049992dec5dfd763b067a53030153ed` |
| linux | mips32le | [Xray-linux-mips32le.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-linux-mips32le.zip) | `793dc40029283eb9ccead188b05abf0d34b64aab16ad1f6eadd204963a54837b` |
| linux | mips32 | [Xray-linux-mips32.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-linux-mips32.zip) | `4ceb213ad7cd8c1fc9250bb886e730665cddb9dfe891291b09231a204f8ba6ef` |
| linux | ppc64le | [Xray-linux-ppc64le.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-linux-ppc64le.zip) | `3a4a7b48c75445eda394e31d1ce329ec88f9b157871a4fb1ea9b16443f372e20` |
| linux | ppc64 | [Xray-linux-ppc64.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-linux-ppc64.zip) | `bc54aa3b0d6e6946fd64eb61cf2889d3c8854cbf125f937a4e05baef7a340fa4` |
| linux | s390x | [Xray-linux-s390x.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-linux-s390x.zip) | `5657912fbd7429d8a0202dccd8815a297fe49d009216a5359af238ebb6f0db4c` |
| macos | 64 | [Xray-macos-64.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-macos-64.zip) | `488963e676e06f5e48547f9dd38116aaca8de4234959b4272ae8f284e658dfd0` |
| macos | arm64-v8a | [Xray-macos-arm64-v8a.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-macos-arm64-v8a.zip) | `233f0c66681cd0726f81a6b2b6ed6a5710869e312047b522e46ed53035bebd26` |
| android | arm64-v8a | [Xray-android-arm64-v8a.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-android-arm64-v8a.zip) | `edcefc25b9b3195b11e18624c8269a969d6aabc39c6298a9a5ab29de15d46f3b` |
| freebsd | 64 | [Xray-freebsd-64.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-freebsd-64.zip) | `d86d4b2c7498244b0aea8c936b59154b743401c6c0326c222ce367c229777ba6` |
| freebsd | 32 | [Xray-freebsd-32.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-freebsd-32.zip) | `37d8b8f7d07189e3366b3059fbab89f9676f96c5c6f057b9eaf183d6ce65e579` |
| freebsd | arm64-v8a | [Xray-freebsd-arm64-v8a.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-freebsd-arm64-v8a.zip) | `d6d06f71daf393056fa4266c0eba8eaca6ebd0f227e6e3fa126fbf5edf249c8b` |
| freebsd | arm32-v7a | [Xray-freebsd-arm32-v7a.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-freebsd-arm32-v7a.zip) | `45670785e16044231fa1c3369644052e9dfc3938ada09f189feafcd47666f16c` |
| openbsd | 64 | [Xray-openbsd-64.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-openbsd-64.zip) | `c9c6f0bf17f9b85618012b1a5439451ea86b99eb56e327df2a27653b9aea177b` |
| openbsd | 32 | [Xray-openbsd-32.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-openbsd-32.zip) | `e3dd1a3525c741f7c0fe8c0dc98372b9753a05ded59b398d61e9310041287187` |
| openbsd | arm64-v8a | [Xray-openbsd-arm64-v8a.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-openbsd-arm64-v8a.zip) | `b0be613b3f6a9f1afa7ceaa36cd3d5dfb4ecaa31e1f6b3e294ab4c8db111c045` |
| openbsd | arm32-v7a | [Xray-openbsd-arm32-v7a.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-openbsd-arm32-v7a.zip) | `369b68b801f5b53058af509bf6f12a90bb268219195a0c104fa2aa192c67c727` |


<img src="assets/brand/divider.svg" width="100%" alt="">

<p align="center"><sub>Ⅴ &nbsp;·&nbsp; 节 点 账 簿</sub></p>

### 节点账簿

- 已验证出网：**456**
- 未验证（协议不支持 / 连不通 / 超出验证名额）：**0**
- 最快延迟：**30 ms**
- 协议分布：vmess 202 · vless 244 · trojan 10
- 更新时间：2026-12-17 12:38:03 UTC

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

**已验证订阅：** https://leechuihui.github.io/FreeHarbor/sub/verified.txt

[订阅源全文（含未验证）](https://leechuihui.github.io/FreeHarbor/sub/all.txt) · [RSS feed](https://leechuihui.github.io/FreeHarbor/sub/all.txt)

<img src="assets/brand/divider.svg" width="100%" alt="">

## English

<p align="center"><sub>Ⅰ &nbsp;·&nbsp; THE PORT</sub></p>

### The port

**FreeHarbor / The Free Port** — a permanently free, auto-updating VPN node subscription harbour. It does four things: scrape public free nodes, dial each one for real, keep a clean list sorted by latency, and publish subscriptions plus QR codes. A cron job on our own VPS runs the whole thing every three hours.

|  |  |
|:--|:--|
| **Live page** | [leechuihui.github.io/FreeHarbor](https://leechuihui.github.io/FreeHarbor/) |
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
https://leechuihui.github.io/FreeHarbor/sub/verified.txt
```

If it is unreachable, use the GitHub backup: `https://raw.githubusercontent.com/Leechuihui/FreeHarbor/main/sub/verified.txt`

**Everything, plain text**

```
https://leechuihui.github.io/FreeHarbor/sub/all.txt
```

If it is unreachable, use the GitHub backup: `https://raw.githubusercontent.com/Leechuihui/FreeHarbor/main/sub/all.txt`

**Everything, Base64** (better compatibility with v2rayN / Shadowrocket)

```
https://leechuihui.github.io/FreeHarbor/sub/all.base64.txt
```

If it is unreachable, use the GitHub backup: `https://raw.githubusercontent.com/Leechuihui/FreeHarbor/main/sub/all.base64.txt`

**The fastest twenty**

```
https://leechuihui.github.io/FreeHarbor/sub/best.txt
```

If it is unreachable, use the GitHub backup: `https://raw.githubusercontent.com/Leechuihui/FreeHarbor/main/sub/best.txt`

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

### Client installers

Upstream is often unreachable from mainland China, so every package is mirrored to this repo's release — official originals, renamed nowhere, all carrying a SHA-256. When this account's GitHub is rate-limited, the main link points straight at the upstream original and only the backup goes through the mirror.

| Client | Platform | Package | SHA-256 |
|---|---|---|---|
| v2rayNG | android | [v2rayNG_2.3.15-fdroid_universal.apk](https://github.com/2dust/v2rayNG/releases/download/2.3.15/v2rayNG_2.3.15-fdroid_universal.apk) | `db42c51aa83f2bb31011adc6118fe9826ab3f395e502c928f00f553a993bbd80` |
| v2rayN | windows | [v2rayN-windows-64.zip](https://github.com/2dust/v2rayN/releases/download/7.25.6/v2rayN-windows-64.zip) | `9b94718c2a214a246b04dec84b9a27f1f0ced8489c2dd25eb80a0fbb806bd13f` |
| Clash Verge Rev | windows | [Clash.Verge_2.6.0_x64-setup.exe](https://github.com/clash-verge-rev/clash-verge-rev/releases/download/v2.6.0/Clash.Verge_2.6.0_x64-setup.exe) | `11c0acb973993910d49c85a6f8d3039372f4c88ddb64417005afc056656e93c0` |
| Clash Verge Rev | macos | [Clash.Verge_2.6.0_x64.dmg](https://github.com/clash-verge-rev/clash-verge-rev/releases/download/v2.6.0/Clash.Verge_2.6.0_x64.dmg) | `bae56dc12ee370f5ed1871fe84dc9fba0a77b13edf75aaf367f0b9811baf57b5` |
| Clash Verge Rev | macos | [Clash.Verge_2.6.0_aarch64.dmg](https://github.com/clash-verge-rev/clash-verge-rev/releases/download/v2.6.0/Clash.Verge_2.6.0_aarch64.dmg) | `e0360833025103b036bd9b2f3480290f977046139e97f82926602da943c13bd4` |
| Clash Verge Rev | linux | [Clash.Verge_2.6.0_amd64.deb](https://github.com/clash-verge-rev/clash-verge-rev/releases/download/v2.6.0/Clash.Verge_2.6.0_amd64.deb) | `0b2f77abbb1fd0c4bbf9069b5caa537e43fc78511175da7fbfc6de6de3d46e6d` |


### Download the core (Xray-core v26.11.9)

Every node here was really dialled with this core. The version is pinned and never follows latest. Official original archives, all carrying an official SHA-256 — verify before unzipping.

| Platform | Arch | Package | SHA-256 |
|---|---|---|---|
| windows | 64 | [Xray-windows-64.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-windows-64.zip) | `1262522266337b824f07beb8e1375786b437683b3890105469088f8e17e0a69d` |
| windows | 32 | [Xray-windows-32.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-windows-32.zip) | `a5b6d456688612b678d2d528626d192972c96e645ae4e1e7fbb2566421f60bce` |
| windows | arm64-v8a | [Xray-windows-arm64-v8a.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-windows-arm64-v8a.zip) | `9fdd48ff890e54ffdc37f92df9037c940fe4d4f914755b70cc644b97e9678a83` |
| win7 | 64 | [Xray-win7-64.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-win7-64.zip) | `df87ef380c58d3e2286b4e49834f4b6a4819a8155ebf9124b4610b0d8148af7e` |
| win7 | 32 | [Xray-win7-32.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-win7-32.zip) | `48a8b160a0f45d21bd56aa81d74c2420758fa72abac75b4b6faf45767c5ef48f` |
| linux | 64 | [Xray-linux-64.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-linux-64.zip) | `b651f7e1d9966ee2c1b1ee1bf8b52c72771824d3065dce96bbc8bcc19ed95f82` |
| linux | 32 | [Xray-linux-32.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-linux-32.zip) | `225343a01db48e23c1d3091e7fa45971b0d12c20943927846a4a87da374e384d` |
| linux | arm64-v8a | [Xray-linux-arm64-v8a.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-linux-arm64-v8a.zip) | `64ed6858982a7f5eb85d88b811089063bd4f17561f4c8f44e0f1dc8e6f6430be` |
| linux | arm32-v7a | [Xray-linux-arm32-v7a.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-linux-arm32-v7a.zip) | `19c51e08a6562705fb1cb032a84fd87df21d7e27b194f035be7e754dbe3a97b3` |
| linux | arm32-v6 | [Xray-linux-arm32-v6.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-linux-arm32-v6.zip) | `955be2b84854ba566b2afc6c20186967e5a0ce7b2078e0f4e9a99e3aac662f38` |
| linux | arm32-v5 | [Xray-linux-arm32-v5.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-linux-arm32-v5.zip) | `b6c0ace0208f57a7dfbdd5320566ec92b84d276bdc0d911a239bbc3433e84612` |
| linux | loong64 | [Xray-linux-loong64.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-linux-loong64.zip) | `00b1f594b2199df13e55a4e5fda1b468353c0c2d3efbe18ea3b08de29611586b` |
| linux | riscv64 | [Xray-linux-riscv64.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-linux-riscv64.zip) | `296884b8601ee95dba31e6664c6121d80e33697382a1f564f05b028e61601a84` |
| linux | mips64le | [Xray-linux-mips64le.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-linux-mips64le.zip) | `bc84f436a76c429e5bab46ef0c2338ee67d049ec5f9b7676611ead2bc0276f77` |
| linux | mips64 | [Xray-linux-mips64.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-linux-mips64.zip) | `5dfa670184e3174e9d1a585116c2abff9049992dec5dfd763b067a53030153ed` |
| linux | mips32le | [Xray-linux-mips32le.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-linux-mips32le.zip) | `793dc40029283eb9ccead188b05abf0d34b64aab16ad1f6eadd204963a54837b` |
| linux | mips32 | [Xray-linux-mips32.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-linux-mips32.zip) | `4ceb213ad7cd8c1fc9250bb886e730665cddb9dfe891291b09231a204f8ba6ef` |
| linux | ppc64le | [Xray-linux-ppc64le.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-linux-ppc64le.zip) | `3a4a7b48c75445eda394e31d1ce329ec88f9b157871a4fb1ea9b16443f372e20` |
| linux | ppc64 | [Xray-linux-ppc64.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-linux-ppc64.zip) | `bc54aa3b0d6e6946fd64eb61cf2889d3c8854cbf125f937a4e05baef7a340fa4` |
| linux | s390x | [Xray-linux-s390x.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-linux-s390x.zip) | `5657912fbd7429d8a0202dccd8815a297fe49d009216a5359af238ebb6f0db4c` |
| macos | 64 | [Xray-macos-64.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-macos-64.zip) | `488963e676e06f5e48547f9dd38116aaca8de4234959b4272ae8f284e658dfd0` |
| macos | arm64-v8a | [Xray-macos-arm64-v8a.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-macos-arm64-v8a.zip) | `233f0c66681cd0726f81a6b2b6ed6a5710869e312047b522e46ed53035bebd26` |
| android | arm64-v8a | [Xray-android-arm64-v8a.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-android-arm64-v8a.zip) | `edcefc25b9b3195b11e18624c8269a969d6aabc39c6298a9a5ab29de15d46f3b` |
| freebsd | 64 | [Xray-freebsd-64.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-freebsd-64.zip) | `d86d4b2c7498244b0aea8c936b59154b743401c6c0326c222ce367c229777ba6` |
| freebsd | 32 | [Xray-freebsd-32.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-freebsd-32.zip) | `37d8b8f7d07189e3366b3059fbab89f9676f96c5c6f057b9eaf183d6ce65e579` |
| freebsd | arm64-v8a | [Xray-freebsd-arm64-v8a.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-freebsd-arm64-v8a.zip) | `d6d06f71daf393056fa4266c0eba8eaca6ebd0f227e6e3fa126fbf5edf249c8b` |
| freebsd | arm32-v7a | [Xray-freebsd-arm32-v7a.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-freebsd-arm32-v7a.zip) | `45670785e16044231fa1c3369644052e9dfc3938ada09f189feafcd47666f16c` |
| openbsd | 64 | [Xray-openbsd-64.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-openbsd-64.zip) | `c9c6f0bf17f9b85618012b1a5439451ea86b99eb56e327df2a27653b9aea177b` |
| openbsd | 32 | [Xray-openbsd-32.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-openbsd-32.zip) | `e3dd1a3525c741f7c0fe8c0dc98372b9753a05ded59b398d61e9310041287187` |
| openbsd | arm64-v8a | [Xray-openbsd-arm64-v8a.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-openbsd-arm64-v8a.zip) | `b0be613b3f6a9f1afa7ceaa36cd3d5dfb4ecaa31e1f6b3e294ab4c8db111c045` |
| openbsd | arm32-v7a | [Xray-openbsd-arm32-v7a.zip](https://github.com/XTLS/Xray-core/releases/download/v26.11.9/Xray-openbsd-arm32-v7a.zip) | `369b68b801f5b53058af509bf6f12a90bb268219195a0c104fa2aa192c67c727` |


<img src="assets/brand/divider.svg" width="100%" alt="">

<p align="center"><sub>Ⅴ &nbsp;·&nbsp; THE LEDGER</sub></p>

### Current nodes

- Verified online: **456**
- Unverified (unsupported protocol / unreachable / over the quota): **0**
- Fastest latency: **30 ms**
- By protocol: vmess 202 · vless 244 · trojan 10
- Updated: 2026-12-17 12:38:03 UTC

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

**Verified subscription:** https://leechuihui.github.io/FreeHarbor/sub/verified.txt

[Full subscription (unverified included)](https://leechuihui.github.io/FreeHarbor/sub/all.txt) · [RSS feed](https://leechuihui.github.io/FreeHarbor/sub/all.txt)

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/brand/footer-dark.svg">
  <img src="assets/brand/footer-light.svg" width="100%" alt="愿风常顺，愿网常通">
</picture>

</div>
