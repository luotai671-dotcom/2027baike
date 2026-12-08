---
title: 2027 iOS 苹果手机图文配置教程（Shadowrocket 小火箭 / Clash Mi）
createTime: 2026-12-07 18:00:00
permalink: /blog/ios-guide/
categories:
  - 客户端教程
tags:
  - iOS
  - Shadowrocket
  - VLESS
---

iOS 苹果手机与 iPadOS 端推荐使用 **Shadowrocket（小火箭）**、**Stash** 或全平台开源的 **Clash Mi**，全面支持 VLESS 协议与规则分流。

## 一、 准备外区 Apple ID 并下载客户端

![步骤一：校验官方下载渠道与对应系统架构](/img/guides/step-1-download.svg)

1. 由于国区 App Store 已下架代理工具，请先登录美区/港区 Apple ID。
2. 搜索并下载 **Shadowrocket**（约 2.99 美元）、**Stash** 或 **Clash Mi**（独立客户端详尽指南：[Shadowrocket 图文教程](/clients/shadowrocket/) · [Stash 图文教程](/clients/stash/) · [Clash Mi 图文教程](/clients/clash-mi/)）。下载后可随时切回自己的国区 ID 日常使用。

## 二、 复制订阅链接并导入 iOS 客户端

![步骤二：从机场面板复制订阅并导入客户端](/img/guides/step-2-subscribe.svg)

1. 在 Safari 浏览器登录机场面板（如主推品牌 [闪电鼠](https://chenpin.shandianshuaff.com/#/?code=m28TvPVX){target="_blank" rel="nofollow sponsored noopener"}，含推广链接，通过链接注册可能为本站带来佣金），点击“一键导入 Shadowrocket”或手动复制通用订阅链接。
2. 若手动导入：打开小火箭右上角「+」→ 类型选择 `Subscribe` → 粘贴 URL → 点击右上角「完成」。

## 三、 切换规则路由并允许 VPN 权限

![步骤三：开启规则分流与系统代理或TUN模式](/img/guides/step-3-rule-tun.svg)

1. 在首页将「全局路由」保持为 **配置（Config）**（即规则分流模式），点击顶部连接开关。
2. 首次开启系统会弹窗提示“Shadowrocket 想添加 VPN 配置”，点击允许并验证 Face ID / 锁屏密码即可。

## 四、 AI 工具地区选择与延迟测试

![步骤四：AI工具分流与晚高峰延迟验证](/img/guides/step-4-ai-verify.svg)

- 在首页点击「连通性测试」，选择延迟较低的香港或新加坡 IEPL 节点日常浏览；使用 ChatGPT / Claude 时请手动切至 **美国、新加坡或日本节点**。
