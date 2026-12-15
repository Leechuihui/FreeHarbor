# 🌊 FreeHarbor 自由港 · 永久免费 VPN 节点订阅

[![Live Site](https://img.shields.io/badge/🌐_Live_Site-leechuihui.github.io%2FFreeHarbor-3fb950?style=for-the-badge)](https://leechuihui.github.io/FreeHarbor/)
[![Auto Update](https://img.shields.io/badge/🔄_Auto_Update-every_3h-58a6ff?style=for-the-badge)](https://github.com/Leechuihui/FreeHarbor/actions)
[![Verified Nodes](https://img.shields.io/badge/✅_Egress_Verified-xray_core-8b5cf6?style=for-the-badge)](#tooling)
[![License](https://img.shields.io/badge/📄_Use_at_your_own_risk-MIT-yellow?style=for-the-badge)](#notes)

**FreeHarbor / The Free Port** — 永久免费、自动更新的 VPN 节点订阅站。抓取公开免费节点，经真实出网验证后按延迟排序，生成订阅与二维码；每 3 小时由 GitHub Actions 自动刷新，零服务器成本。

> **English below** ↓ | **英文说明在下方** | [简体中文](README.zh-CN.md)

**在线页面 / Live page：** https://leechuihui.github.io/FreeHarbor/

> 首次使用需在仓库 Settings → Pages 里把 Source 设为 **GitHub Actions**，之后每次刷新会自动发布。

> 页面顶部有一条新鲜度指示，按最近一次成功发布的时刻计算。绿色=新鲜，黄色=开始变旧，红色=偏旧该换客户端配置了。数据超过 8 小时没更新，看门狗会自动补跑并升级成 issue。

---

## 中文

### 一键订阅

```
https://raw.githubusercontent.com/Leechuihui/FreeHarbor/main/sub/all.txt
```

base64 格式（v2rayN / Shadowrocket 兼容更好）：

```
https://raw.githubusercontent.com/Leechuihui/FreeHarbor/main/sub/all.base64.txt
```

只要最快的一批（前 20 条）：

```
https://raw.githubusercontent.com/Leechuihui/FreeHarbor/main/sub/best.txt
```

只要真实验证出网的（推荐，不会有导入即失效的节点）：

```
https://raw.githubusercontent.com/Leechuihui/FreeHarbor/main/sub/verified.txt
```

### 使用教程（图文）

| 平台 | 教程 |
|---|---|
| Android | ![Android 中文教程](assets/guide-android-zh.png) |
| iPhone / iPad | ![iOS 中文教程](assets/guide-ios-zh.png) |
| Windows | ![Windows 中文教程](assets/guide-windows-zh.png) |
| macOS | ![macOS 中文教程](assets/guide-mac-zh.png) |

### 客户端

| 平台 | 客户端 | 方式 |
|---|---|---|
| Android | [v2rayNG](https://github.com/2dust/v2rayNG/releases/latest) | 扫码 / 订阅 |
| Windows | [v2rayN](https://github.com/2dust/v2rayN/releases/latest) | 订阅 |
| iOS / macOS | [Shadowrocket](https://apps.apple.com/app/shadowrocket/id932747118) | 扫码 |
| 桌面 GUI | [Clash Verge Rev](https://github.com/clash-verge-rev/clash-verge-rev/releases/latest) | 导入 [clash.yaml](clients/clash.yaml) |
| 全平台 CLI | [sing-box](https://github.com/SagerNet/sing-box/releases/latest) | 导入 [singbox.json](clients/singbox.json) |

### 客户端安装包

上游在国内经常拉不动，这里全部转存到本仓库的 release，官方原包不改名，全部带 SHA-256。

| 客户端 | 平台 | 包 | SHA-256 |
|---|---|---|---|
| v2rayNG | android | [v2rayNG_2.3.15-fdroid_universal.apk](https://github.com/Leechuihui/FreeHarbor/releases/download/clients/v2rayNG_2.3.15-fdroid_universal.apk) | `db42c51aa83f2bb31011adc6118fe9826ab3f395e502c928f00f553a993bbd80` |
| v2rayN | windows | [v2rayN-windows-64.zip](https://github.com/Leechuihui/FreeHarbor/releases/download/clients/v2rayN-windows-64.zip) | `9b94718c2a214a246b04dec84b9a27f1f0ced8489c2dd25eb80a0fbb806bd13f` |
| Clash Verge Rev | windows | [Clash.Verge_2.5.10_x64-setup.exe](https://github.com/Leechuihui/FreeHarbor/releases/download/clients/Clash.Verge_2.5.10_x64-setup.exe) | `929da9303b643b80ce309ab29f618e37a5562f515d1fa55ebf5b86c822504450` |
| Clash Verge Rev | macos | [Clash.Verge_2.5.10_x64.dmg](https://github.com/Leechuihui/FreeHarbor/releases/download/clients/Clash.Verge_2.5.10_x64.dmg) | `b1d6938680f3e411b5961e56591faaa92c95e9676f54ebfdfa98b7eab374023e` |
| Clash Verge Rev | macos | [Clash.Verge_2.5.10_aarch64.dmg](https://github.com/Leechuihui/FreeHarbor/releases/download/clients/Clash.Verge_2.5.10_aarch64.dmg) | `40d4a7da4543d75f573a5cfcc31543b0b4bf7e02caa122a9ca50654859585839` |
| Clash Verge Rev | linux | [Clash.Verge_2.5.10_amd64.deb](https://github.com/Leechuihui/FreeHarbor/releases/download/clients/Clash.Verge_2.5.10_amd64.deb) | `add8564811ba4d2305da443288d23a26c5ed19674b676a0bb58b99ec4f7d13cf` |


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

### 当前节点

- 已验证出网：**540**
- 未验证（协议不支持 / 连不通 / 超出验证名额）：**0**
- 最快延迟：**62 ms**
- 协议分布：vless 453 · vmess 62 · trojan 25
- 更新时间：2026-12-15 03:22:31 UTC

### 工具

七个 Node 脚本，纯标准库 + `qrcode`；教程图由 `tools/guides.py`（Pillow）生成：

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
```

要加自己的源，往 `tools/sources.txt` 追加一行 URL 就行，支持明文列表、base64 订阅、Clash YAML 三种格式。

### 说明

节点来自公开免费源，稳定性不保证。通过验证只代表当下这一刻能出网。别拿它传敏感数据。

hysteria2 / tuic / ssr 无法用 xray 验证，Shadowsocks 则是 xray 26 起整个移除，这几类原样保留并排在末尾。

---

## English

**FreeHarbor / The Free Port** — a permanently free, auto-updating VPN node subscription site. Public free nodes are scraped, verified end-to-end through a real connection, sorted by latency, and published as subscriptions and QR codes. GitHub Actions refreshes everything every 3 hours at zero server cost.

> **Keywords:** free VPN, free nodes, VPN subscription, free scientific internet access, proxy tools, accelerator, proxy nodes, Shadowrocket, Clash, Xray, v2ray, vless, vmess, trojan, proxy, scientific internet access, proxy tools, VPN proxy, free VPN nodes, forever free VPN, daily updated VPN, real-time updated VPN, 3-hour updated VPN, lowest latency VPN, stable free nodes.

> **SEO Description:** FreeHarbor — permanently free VPN node subscriptions, auto-refreshed every 3 hours, scan to connect. Verified online nodes sorted by latency, lowest first, at zero server cost.

**Live page:** https://leechuihui.github.io/FreeHarbor/

> First time only: set Settings → Pages → Source to **GitHub Actions**. Every later refresh publishes itself.

### One-tap subscription

```
https://raw.githubusercontent.com/Leechuihui/FreeHarbor/main/sub/all.txt
```

Base64 format (better compatibility with v2rayN / Shadowrocket):

```
https://raw.githubusercontent.com/Leechuihui/FreeHarbor/main/sub/all.base64.txt
```

Fastest 20 only:

```
https://raw.githubusercontent.com/Leechuihui/FreeHarbor/main/sub/best.txt
```

### Step-by-step guides

| Platform | Guide |
|---|---|
| Android | ![Android guide](assets/guide-android-en.png) |
| iPhone / iPad | ![iOS guide](assets/guide-ios-en.png) |
| Windows | ![Windows guide](assets/guide-windows-en.png) |
| macOS | ![macOS guide](assets/guide-mac-en.png) |

### Clients

| Platform | Client | How |
|---|---|---|
| Android | [v2rayNG](https://github.com/2dust/v2rayNG/releases/latest) | Scan / subscribe |
| Windows | [v2rayN](https://github.com/2dust/v2rayN/releases/latest) | Subscribe |
| iOS / macOS | [Shadowrocket](https://apps.apple.com/app/shadowrocket/id932747118) | Scan |
| Desktop GUI | [Clash Verge Rev](https://github.com/clash-verge-rev/clash-verge-rev/releases/latest) | Import [clash.yaml](clients/clash.yaml) |
| CLI, all platforms | [sing-box](https://github.com/SagerNet/sing-box/releases/latest) | Import [singbox.json](clients/singbox.json) |

### Client installers

Upstream is often unreachable from mainland China, so every package is mirrored to this repo's release — official originals, renamed nowhere, all carrying a SHA-256.

| Client | Platform | Package | SHA-256 |
|---|---|---|---|
| v2rayNG | android | [v2rayNG_2.3.15-fdroid_universal.apk](https://github.com/Leechuihui/FreeHarbor/releases/download/clients/v2rayNG_2.3.15-fdroid_universal.apk) | `db42c51aa83f2bb31011adc6118fe9826ab3f395e502c928f00f553a993bbd80` |
| v2rayN | windows | [v2rayN-windows-64.zip](https://github.com/Leechuihui/FreeHarbor/releases/download/clients/v2rayN-windows-64.zip) | `9b94718c2a214a246b04dec84b9a27f1f0ced8489c2dd25eb80a0fbb806bd13f` |
| Clash Verge Rev | windows | [Clash.Verge_2.5.10_x64-setup.exe](https://github.com/Leechuihui/FreeHarbor/releases/download/clients/Clash.Verge_2.5.10_x64-setup.exe) | `929da9303b643b80ce309ab29f618e37a5562f515d1fa55ebf5b86c822504450` |
| Clash Verge Rev | macos | [Clash.Verge_2.5.10_x64.dmg](https://github.com/Leechuihui/FreeHarbor/releases/download/clients/Clash.Verge_2.5.10_x64.dmg) | `b1d6938680f3e411b5961e56591faaa92c95e9676f54ebfdfa98b7eab374023e` |
| Clash Verge Rev | macos | [Clash.Verge_2.5.10_aarch64.dmg](https://github.com/Leechuihui/FreeHarbor/releases/download/clients/Clash.Verge_2.5.10_aarch64.dmg) | `40d4a7da4543d75f573a5cfcc31543b0b4bf7e02caa122a9ca50654859585839` |
| Clash Verge Rev | linux | [Clash.Verge_2.5.10_amd64.deb](https://github.com/Leechuihui/FreeHarbor/releases/download/clients/Clash.Verge_2.5.10_amd64.deb) | `add8564811ba4d2305da443288d23a26c5ed19674b676a0bb58b99ec4f7d13cf` |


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

### Current nodes

- Verified online: **540**
- Unverified (unsupported protocol / unreachable / over the quota): **0**
- Fastest latency: **62 ms**
- By protocol: vless 453 · vmess 62 · trojan 25
- Updated: 2026-12-15 03:22:31 UTC

### Tooling

Seven Node scripts on the standard library plus `qrcode`; guide images come from `tools/guides.py` (Pillow):

```bash
npm install
node tools/fetch.mjs      # scrape upstream sources from tools/sources.txt → data/raw/
node tools/parse.mjs      # parse, dedupe, drop private/broken → data/nodes.json
node tools/probe.mjs      # TCP reachability → data/checked.json
node tools/verify.mjs     # real egress check per node → data/verified.json
node tools/kernel.mjs     # pinned core version → data/kernel.json (links + SHA-256)
node tools/export.mjs     # subscriptions, QR codes, client configs, page, README
python3 tools/guides.py   # regenerate bilingual guide images → assets/
```

To add a source, append one URL per line to `tools/sources.txt`. Plain lists, base64 subscriptions and Clash YAML are all accepted.

### Notes

Nodes come from public free sources; stability is not guaranteed. A passed verification only means the node worked at that moment. Do not send sensitive data through them.

hysteria2 / tuic / ssr cannot be verified with xray, and Shadowsocks was removed entirely in xray 26. Those are kept as-is and sorted last.

---

## 🌟 Star History / 星标历史

If this project saved you time, consider giving it a star ⭐ — it helps others find free, verified nodes.

[![Star History Chart](https://api.star-history.com/svg?repos=Leechuihui/FreeHarbor&type=Date)](https://star-history.com/#Leechuihui/FreeHarbor&Date)

## 🔗 Related / 相关项目

- [v2rayNG](https://github.com/2dust/v2rayNG) · [v2rayN](https://github.com/2dust/v2rayN) — the clients this site's subscriptions are tested with
- [sing-box](https://github.com/SagerNet/sing-box) — universal proxy platform
- [Xray-core](https://github.com/XTLS/Xray-core) — the verification engine behind egress checks

---

### Subscriptions (RSS)

**Chinese subscription:** https://leechuihui.github.io/FreeHarbor/sub/verified.txt  
**English subscription:** https://leechuihui.github.io/FreeHarbor/sub/verified.txt

[Full subscription (unverified included)](https://leechuihui.github.io/FreeHarbor/sub/all.txt) · [RSS feed](https://leechuihui.github.io/FreeHarbor/sub/all.txt)
