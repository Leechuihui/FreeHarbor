[English](README.md) | **简体中文**

# 🌊 FreeHarbor 自由港 · 永久免费 VPN 节点订阅

[![Live Site](https://img.shields.io/badge/🌐_Live_Site-leechuihui.github.io%2FFreeHarbor-3fb950?style=for-the-badge)](https://leechuihui.github.io/FreeHarbor/)
[![Auto Update](https://img.shields.io/badge/🔄_Auto_Update-every_3h-58a6ff?style=for-the-badge)](https://github.com/Leechuihui/FreeHarbor/actions)
[![Verified Nodes](https://img.shields.io/badge/✅_Egress_Verified-xray_core-8b5cf6?style=for-the-badge)](#工具)
[![License](https://img.shields.io/badge/📄_Use_at_your_own_risk-MIT-yellow?style=for-the-badge)](#说明)

**FreeHarbor / The Free Port** — 永久免费、自动更新的 VPN 节点订阅站。抓取公开免费节点，经真实出网验证后按延迟排序，生成订阅与二维码；每 3 小时由 GitHub Actions 自动刷新，零服务器成本。

> **关键词：** 免费VPN、免费节点、VPN订阅、免费科学上网、翻墙工具、梯子、加速器、代理节点、小火箭、Clash、Xray、v2ray、vless、vmess、trojan、代理、科学上网、翻墙工具、VPN代理、免费VPN节点、永久免费VPN、每日更新VPN、实时更新VPN、2小时更新VPN、全网最低延迟VPN、稳定免费节点。

> **SEO 描述：** FreeHarbor 自由港 — 永久免费的 VPN 节点订阅，2小时实时更新，扫码即连。全网最低延迟，已验证出网节点 3000+，每3小时自动刷新，零服务器成本。

**在线页面：** https://leechuihui.github.io/FreeHarbor/

> 首次使用需在仓库 Settings → Pages 里把 Source 设为 **GitHub Actions**，之后每次刷新会自动发布。

> 页面顶部有一条新鲜度指示，按最近一次成功发布的时刻计算。绿色=新鲜，黄色=开始变旧，红色=偏旧该换客户端配置了。数据超过 8 小时没更新，看门狗会自动补跑并升级成 issue。

---

## 一键订阅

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

## 使用教程（图文）

| 平台 | 教程 |
|---|---|
| Android | ![Android 中文教程](assets/guide-android-zh.png) |
| iPhone / iPad | ![iOS 中文教程](assets/guide-ios-zh.png) |
| Windows | ![Windows 中文教程](assets/guide-windows-zh.png) |
| macOS | ![macOS 中文教程](assets/guide-mac-zh.png) |

## 客户端

| 平台 | 客户端 | 方式 |
|---|---|---|
| Android | [v2rayNG](https://github.com/2dust/v2rayNG/releases/latest) | 扫码 / 订阅 |
| Windows | [v2rayN](https://github.com/2dust/v2rayN/releases/latest) | 订阅 |
| iOS / macOS | [Shadowrocket](https://apps.apple.com/app/shadowrocket/id932747118) | 扫码 |
| 桌面 GUI | [Clash Verge Rev](https://github.com/clash-verge-rev/clash-verge-rev/releases/latest) | 导入 [clash.yaml](clients/clash.yaml) |
| 全平台 CLI | [sing-box](https://github.com/SagerNet/sing-box/releases/latest) | 导入 [singbox.json](clients/singbox.json) |

## 当前节点

- 已验证出网：**295**
- 未验证（协议不支持 / 连不通 / 超出验证名额）：**0**
- 最快延迟：**67 ms**
- 协议分布：vless 243 · vmess 50 · trojan 2
- 更新时间：2026-12-12 07:22:54 UTC

## 工具

五个 Node 脚本，纯标准库 + `qrcode`；教程图由 `tools/guides.py`（Pillow）生成：

```bash
npm install
node tools/fetch.mjs      # 抓取 tools/sources.txt 里的上游源 → data/raw/
node tools/parse.mjs      # 解析、去重、过滤私网/坏端口 → data/nodes.json
node tools/probe.mjs      # TCP 探测存活 → data/checked.json
node tools/verify.mjs     # 经每个节点真实出网 → data/verified.json
node tools/export.mjs     # 生成订阅、二维码、客户端配置、页面、README
python3 tools/guides.py   # 重新生成双语教程图 → assets/
```

要加自己的源，往 `tools/sources.txt` 追加一行 URL 就行，支持明文列表、base64 订阅、Clash YAML 三种格式。

## 说明

节点来自公开免费源，稳定性不保证。通过验证只代表当下这一刻能出网。别拿它传敏感数据。

hysteria2 / tuic / ssr 无法用 xray 验证，Shadowsocks 则是 xray 26 起整个移除，这几类原样保留并排在末尾。

## 🌟 星标历史

如果这个项目为你节省了时间，欢迎点一个 Star ⭐ —— 这能让更多人找到免费、已验证的节点。

[![Star History Chart](https://api.star-history.com/svg?repos=Leechuihui/FreeHarbor&type=Date)](https://star-history.com/#Leechuihui/FreeHarbor&Date)

## 🔗 相关项目

- [v2rayNG](https://github.com/2dust/v2rayNG) · [v2rayN](https://github.com/2dust/v2rayN) — 本站订阅所测试使用的客户端
- [sing-box](https://github.com/SagerNet/sing-box) — 通用代理平台
- [Xray-core](https://github.com/XTLS/Xray-core) — 出网验证背后的验证引擎

---

### 订阅更新（RSS）

**中文订阅：** https://leechuihui.github.io/FreeHarbor/sub/verified.txt  
**英文订阅：** https://leechuihui.github.io/FreeHarbor/sub/verified.txt

[订阅源全文（含未验证）](https://leechuihui.github.io/FreeHarbor/sub/all.txt) · [RSS feed](https://leechuihui.github.io/FreeHarbor/sub/all.txt)
