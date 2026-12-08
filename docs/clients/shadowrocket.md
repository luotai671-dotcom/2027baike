---
title: Shadowrocket 图文安装与配置教程（2027 最新版 / 支持 VLESS）
permalink: /clients/shadowrocket/
createTime: 2026-12-08 17:00:00
---

**Shadowrocket** 是基于 **自研多协议内核** 内核的代理客户端，支持 **iOS** 平台，完整兼容 **VLESS、Trojan、Shadowsocks、Hysteria 2** 等现代传输协议。iOS 端最普及的轻量全能客户端（需外区 App Store）。本文提供从正版下载、订阅导入、规则分流到 AI 解锁排错的完整图文教程。

## 一、 客户端基础规格档案

| 属性维度 | 规格详情 |
| :--- | :--- |
| **客户端名称** | **Shadowrocket** |
| **支持平台** | iOS |
| **底层内核** | 自研多协议内核 |
| **支持协议** | VLESS / Trojan / Shadowsocks / Hysteria 2 |
| **开源状态** | 闭源商业软件 |
| **TUN 虚拟网卡** | 支持（可接管终端与全系统流量） |

## 二、 图文四步配置教程

### 第一步：校验官方下载渠道与对应系统版本

![步骤一：校验官方下载渠道与对应系统架构](/img/guides/step-1-download.svg)

- **操作要点**：iOS 国区已下架，需登录美区/港区等非国区 Apple ID 后在 App Store 购买下载（约 2.99 美元），认准开发商「Shadow Launch Technology」。
- **安全提醒**：切勿通过搜索引擎广告或陌生网盘下载所谓的“绿色破解版”，避免账号与订阅链接泄露。

### 第二步：获取专线机场订阅并导入 Shadowrocket

![步骤二：从机场面板复制订阅并导入客户端](/img/guides/step-2-subscribe.svg)

- **准备订阅**：在支持 **VLESS** 与 **IEPL/IPLC 专线** 的机场面板复制通用订阅链接（以下推荐入口含推广链接，通过链接注册可能为本站带来佣金；本站不冒充官方，不承诺退款、隐私、安全及服务质量）：
  - **闪电鼠**（Rank 1，8元/月，IEPL+内网专线，优惠码 `sd88`）：[前往官网](https://chenpin.shandianshuaff.com/#/?code=m28TvPVX){target="_blank" rel="nofollow sponsored noopener"}
  - **大佬云**（Rank 2，8元/月，IEPL，优惠码 `dly88`）：[前往官网](https://chenpin01.dalaoyunaff.com/#/?code=GQ6CL6Km){target="_blank" rel="nofollow sponsored noopener"}
  - **云界线**（Rank 3，15元/月，IEPL，优惠码 `yjx888`）：[前往官网](https://chenpinga.yunjiexianaff.com/#/?code=rTCMGvQT){target="_blank" rel="nofollow sponsored noopener"}
- **客户端导入路径**：打开小火箭首页点击右上角「+」→「类型」选择 `Subscribe` → 在 URL 栏粘贴机场订阅链接并点击右上角「完成」（也可在机场面板直接点击“一键导入小火箭”）。

### 第三步：切换规则（Rule）分流与开启代理开关

![步骤三：开启规则分流与系统代理或TUN模式](/img/guides/step-3-rule-tun.svg)

- **核心操作**：回到首页将「全局路由」设为「配置（Config）」，开启顶部连接开关，首次连接按提示输入锁屏密码允许创建 VPN 配置即可。
- **为什么必须选 Rule（规则）模式？** 如果误选“全局（Global）”，微信、淘宝、B 站等国内服务也会绕道海外节点，导致国内网页变慢并浪费套餐流量。

### 第四步：AI 工具分流与晚高峰节点测试

![步骤四：AI工具分流与晚高峰延迟验证](/img/guides/step-4-ai-verify.svg)

- **ChatGPT / Claude / Gemini 地区要求**：多数 AI 服务未对香港区域开放。如遇地区不可用提示，请在 **Shadowrocket** 节点列表切换至 **美国、新加坡、日本或台湾节点**。
- **晚高峰验证**：建议在每天 **20:30–22:30** 晚高峰时段打开 YouTube 4K 视频或运行终端测试连续稳定性，不要仅看凌晨的测速数值。

## 三、 常见报错与快速排错清单

1. **导入订阅时提示网络错误 / 获取失败**：请先关闭电脑或手机上旧的代理开关（防止“套娃循环代理”），再点击更新订阅；若主域名被屏蔽，可在机场面板复制「备用订阅链接」。
2. **测速有延迟（ms），但浏览器打不开网页**：检查设备系统时间是否开启“自动设置时间”（TLS/VLESS 握手要求误差小于 90 秒），并确认未与其他代理插件冲突。
3. **更多故障指南**：完整排错手册请查看 [网络故障诊断百科](/article/troubleshooting-guide/)。

## 四、 同类客户端独立图文指南

| 客户端名称 | 支持平台 | 底层内核 | 独立图文页面 |
| :--- | :--- | :--- | :--- |
| **Clash Verge Rev** | Windows / macOS / Linux | Mihomo (Clash.Meta) | [查看图文教程](/clients/clash-verge-rev/) |
| **Mihomo Party** | Windows / macOS / Linux | Mihomo (Clash.Meta) | [查看图文教程](/clients/mihomo-party/) |
| **FlClash** | Windows / macOS / Linux / Android | Clash.Meta | [查看图文教程](/clients/flclash/) |
| **Clash Mi** | Windows / macOS / Android / iOS | Mihomo | [查看图文教程](/clients/clash-mi/) |

返回 [代理客户端兼容性查询中心](/clients/) · 查看 [2027 机场完整排行榜](/airport/)
