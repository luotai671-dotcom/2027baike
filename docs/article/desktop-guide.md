---
title: Windows / macOS / Linux PC端配置图文教程（Clash Verge Rev / Mihomo Party）
createTime: 2026-12-05 12:00:00
permalink: /article/desktop-guide/
tags:
  - Windows
  - macOS
  - Linux
  - Clash Verge
---

PC 桌面端（Windows、macOS、Linux）统一推荐使用开源免费的 **Clash Verge Rev** 或 **Mihomo Party**，原生支持 **VLESS** 协议与 **TUN 虚拟网卡模式**，彻底替代已停更的原版 Clash for Windows。

## 一、 校验官方渠道并安装 PC 客户端

![步骤一：校验官方下载渠道与对应系统架构](/img/guides/step-1-download.svg)

1. 前往 GitHub 官方 Release 下载对应安装包：Windows 选择 `x64-setup.exe`，macOS M1–M4 芯片选择 `aarch64.dmg`，Intel 芯片选择 `x64.dmg`。
2. 独立客户端详尽指南可点击：[Clash Verge Rev 独立图文教程](/clients/clash-verge-rev/) · [Mihomo Party 独立图文教程](/clients/mihomo-party/) · [v2rayN 独立图文教程](/clients/v2rayn/)。

## 二、 复制订阅链接并一键导入

![步骤二：从机场面板复制订阅并导入客户端](/img/guides/step-2-subscribe.svg)

1. 登录支持 VLESS 与 IEPL/IPLC 专线的机场面板（例如主推品牌 [闪电鼠](https://chenpin.shandianshuaff.com/#/?code=m28TvPVX){target="_blank" rel="nofollow sponsored noopener"}，含推广链接，通过链接注册可能为本站带来佣金），点击「复制订阅链接」。
2. 打开 PC 客户端左侧「订阅（Profiles）」，粘贴 URL 并点击「导入」，随后点击生成的订阅卡片将其设为当前激活配置。

## 三、 开启规则（Rule）分流与系统代理 / TUN 模式

![步骤三：开启规则分流与系统代理或TUN模式](/img/guides/step-3-rule-tun.svg)

1. 在「代理（Proxies）」界面确认出站模式处于 **规则（Rule）**，保证国内网页直连不减速。
2. 在「设置（Settings）」开启 **系统代理（System Proxy）** 即可接管浏览器；若需让命令行终端（Git / curl / Claude Code）或桌面 App 走代理，建议同时开启 **TUN 模式**。

## 四、 AI 工具分流与晚高峰测试

![步骤四：AI工具分流与晚高峰延迟验证](/img/guides/step-4-ai-verify.svg)

- 访问 ChatGPT、Claude、Gemini 时请切换至 **美国、新加坡或日本节点**（避开香港节点）。
- 开启系统“自动设置时间”，并在晚高峰 20:30–22:30 验证网页首屏与 4K 流畅度。
