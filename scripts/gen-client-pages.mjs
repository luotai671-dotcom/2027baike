import fs from 'node:fs'
import path from 'node:path'

const clients = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'src/data/clients.json'), 'utf8'))
const services = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'src/data/services.json'), 'utf8'))
const outDir = path.join(process.cwd(), 'docs/clients')
fs.mkdirSync(outDir, { recursive: true })

const top3 = services.slice(0, 3)

const specificTips = {
  'clash-verge-rev': {
    downloadTip: '前往 GitHub 官方 Release 页面，Windows 选择 `x64-setup.exe`，macOS Apple Silicon（M1–M4）选择 `aarch64.dmg`，Intel 芯片选择 `x64.dmg`。',
    menuPath: '打开软件左侧「订阅（Profiles）」→ 顶部输入框粘贴订阅链接 → 点击「导入（Import）」→ 点击刚刚生成卡片使其变成激活高亮状态。',
    switchTip: '回到左侧「设置（Settings）」，打开「系统代理（System Proxy）」；若需让命令行终端或 Docker 走代理，再开启「TUN 模式」（首次开启需授权安装虚拟网卡服务）。',
  },
  'mihomo-party': {
    downloadTip: '前往 Mihomo Party 官方 Release 页面，按系统架构下载对应安装包（Windows 推荐安装版 `setup.exe`，macOS 按芯片选 `arm64` 或 `x64`）。',
    menuPath: '在左侧导航栏点击「订阅管理」→ 粘贴机场提供的通用订阅 URL 并点击「导入」→ 勾选开启「自动更新」以保持节点列表同步。',
    switchTip: '在主页面板开启「系统代理」，并在「代理（Proxies）」页面确认出站模式处于「规则（Rule）」模式，点击测速按钮选择低延迟节点。',
  },
  'flclash': {
    downloadTip: 'FlClash 基于 Flutter 构建，支持桌面与移动端统一界面。请从官方 Release 选择对应平台安装包（Windows/macOS/Linux/Android）。',
    menuPath: '进入「配置（Profiles）」→ 点击右下角「+」号 → 选择「从 URL 导入」，粘贴机场通用订阅地址并保存。',
    switchTip: '返回「仪表盘（Dashboard）」点击右下角启动开关；桌面端可按需开启「系统代理」或「虚拟网卡（TUN）」，移动端授权 VPN 权限即可。',
  },
  'clash-mi': {
    downloadTip: 'Clash Mi 支持 iOS（需外区 App Store）、Android、Windows 与 macOS，内置 Mihomo 内核，免去跨平台换软件的学习成本。',
    menuPath: '点击底部或侧边「我的配置 / 订阅」→ 添加订阅链接 → 等待配置文件下载并解析成功，选中该配置文件作为当前启用配置。',
    switchTip: '回到首页开启连接开关，在模式切换中保持「Rule（规则）」模式；iOS/Android 首次开启需在系统弹窗中点击“允许添加 VPN 配置”。',
  },
  'v2rayn': {
    downloadTip: 'Windows 用户建议在 GitHub 官方 Release 下载 `v2rayN-With-Core.zip`（自带 Xray/sing-box/Mihomo 多内核，解压即用无需额外配内核）。',
    menuPath: '顶部菜单栏点击「订阅分组」→「订阅分组设置」→「添加」，填入备注并粘贴订阅 URL；随后点击「订阅分组」→「更新全部订阅（不通过代理）」。',
    switchTip: '选中节点按 `Enter` 设为活动服务器，在底部状态栏将「系统代理」设为「自动配置系统代理」，「路由」保持「绕过大陆（Bypass mainland）」。',
  },
  'v2rayng': {
    downloadTip: 'Android 用户请从官方 GitHub Release 下载 `v2rayNG_arm64-v8a.apk` 或通用 `universal.apk`，切勿在来路不明的第三方网站下载修改版。',
    menuPath: '点击左上角菜单「≡」→「订阅分组设置」→ 右上角「+」添加订阅地址 → 返回主界面点击右上角「⋮」→「更新订阅」。',
    switchTip: '选中测速延迟最低的节点，点击右下角「V」图标启动；建议在「设置 → 分应用代理」中仅勾选海外应用走代理，大幅省电。',
  },
  'shadowrocket': {
    downloadTip: 'iOS 国区已下架，需登录美区/港区等非国区 Apple ID 后在 App Store 购买下载（约 2.99 美元），认准开发商「Shadow Launch Technology」。',
    menuPath: '打开小火箭首页点击右上角「+」→「类型」选择 `Subscribe` → 在 URL 栏粘贴机场订阅链接并点击右上角「完成」（也可在机场面板直接点击“一键导入小火箭”）。',
    switchTip: '回到首页将「全局路由」设为「配置（Config）」，开启顶部连接开关，首次连接按提示输入锁屏密码允许创建 VPN 配置即可。',
  },
  'stash': {
    downloadTip: 'Stash 是苹果生态（iOS / macOS）专属 Clash 规则客户端，需外区 App Store 购买下载，支持 iCloud 多设备配置同步。',
    menuPath: '打开 Stash 点击「配置文件」→「从 URL 下载」→ 粘贴机场 Clash 订阅地址完成拉取并启用。',
    switchTip: '在首页确认出站模式为「规则（Rule）」，点击「启动」按钮；可在「策略组」中为 AI 工具单独指定美国/新加坡节点。',
  },
  'sing-box': {
    downloadTip: 'sing-box 官方客户端支持全平台（iOS/macOS 可在外区商店搜索 `sing-box`，Android/Windows 可在 GitHub Release 获取），适合极客与进阶用户。',
    menuPath: '进入「Profiles」→「New Profile」→ Type 选择 `Remote`，粘贴机场提供的 sing-box 订阅链接（若仅提供 Clash 链接，可使用支持 Clash 订阅的 Karing/Hiddify）。',
    switchTip: '返回「Dashboard」开启开关，在「Groups」中切换节点并检查日志面板确认无 DNS 或规则报错。',
  },
  'hiddify': {
    downloadTip: 'Hiddify 是基于 sing-box 内核的全平台开源客户端，界面极简傻瓜式，Windows/macOS/Linux/Android/iOS 全端覆盖。',
    menuPath: '打开软件点击主界面「+ 新建配置（New Profile）」→ 从剪贴板添加或粘贴机场订阅链接，自动完成节点拉取。',
    switchTip: '点击主界面中央「点击连接」大按钮即可启用；建议在「设置 → 地区」确认设为中国（China），以自动启用国内直连分流。',
  },
  'karing': {
    downloadTip: 'Karing 同样基于 sing-box 内核，原生兼容 Clash 与 sing-box 两种订阅格式，支持 Windows、macOS、Android 与 iOS（外区商店）。',
    menuPath: '进入「添加配置（Add Profile）」→ 选择「导入订阅链接」，粘贴订阅 URL 后保存并设为当前配置。',
    switchTip: '在首页点击连接开关，保持默认的「Rule（规则）」分流，可在「分流规则」面板直观查看国内直连与 AI 代理命中情况。',
  },
  'openclash': {
    downloadTip: 'OpenClash 运行于 OpenWrt 软路由系统上。请确保路由器已安装 `luci-app-openclash`，并在「插件设置 → 版本更新」中下载并切换至 **Mihomo (Clash.Meta)** 内核以支持 VLESS。',
    menuPath: '进入 OpenClash「配置文件订阅」→ 点击「添加」，填入机场通用订阅链接并勾选「自动更新」，保存配置后点击「更新配置」。',
    switchTip: '在「运行状态」页选择「Redir-Host / Fake-IP（增强）」与「规则（Rule）」模式，点击「启动 OpenClash」，全屋手机/电脑/电视盒子即可免装软件科学上网。',
  },
}

for (const c of clients) {
  const tip = specificTips[c.slug]
  const peers = clients.filter((x) => x.slug !== c.slug).slice(0, 4)

  const md = `---
title: ${c.name} 图文安装与配置教程（2027 最新版 / 支持 VLESS）
permalink: /clients/${c.slug}/
createTime: 2026-12-08 17:00:00
---

**${c.name}** 是基于 **${c.core}** 内核的代理客户端，支持 **${c.platforms.join(' / ')}** 平台，完整兼容 **${c.protocols.join('、')}** 等现代传输协议。${c.recommend}。本文提供从正版下载、订阅导入、规则分流到 AI 解锁排错的完整图文教程。

## 一、 客户端基础规格档案

| 属性维度 | 规格详情 |
| :--- | :--- |
| **客户端名称** | **${c.name}** |
| **支持平台** | ${c.platforms.join('、')} |
| **底层内核** | ${c.core} |
| **支持协议** | ${c.protocols.join(' / ')} |
| **开源状态** | ${c.openSource ? '开源免费' : '闭源商业软件'} |
| **TUN 虚拟网卡** | ${c.tunSupport ? '支持（可接管终端与全系统流量）' : '不支持'} |

## 二、 图文四步配置教程

### 第一步：校验官方下载渠道与对应系统版本

![步骤一：校验官方下载渠道与对应系统架构](/img/guides/step-1-download.svg)

- **操作要点**：${tip.downloadTip}
- **安全提醒**：切勿通过搜索引擎广告或陌生网盘下载所谓的“绿色破解版”，避免账号与订阅链接泄露。

### 第二步：获取专线机场订阅并导入 ${c.name}

![步骤二：从机场面板复制订阅并导入客户端](/img/guides/step-2-subscribe.svg)

- **准备订阅**：在支持 **VLESS** 与 **IEPL/IPLC 专线** 的机场面板复制通用订阅链接（以下推荐入口含推广链接，通过链接注册可能为本站带来佣金；本站不冒充官方，不承诺退款、隐私、安全及服务质量）：
${top3
  .map(
    (s) =>
      `  - **${s.name}**（Rank ${s.rank}，${s.price}，${s.line}${s.coupon ? `，优惠码 \`${s.coupon}\`` : ''}）：[前往官网](${s.url}){target="_blank" rel="nofollow sponsored noopener"}`,
  )
  .join('\n')}
- **客户端导入路径**：${tip.menuPath}

### 第三步：切换规则（Rule）分流与开启代理开关

![步骤三：开启规则分流与系统代理或TUN模式](/img/guides/step-3-rule-tun.svg)

- **核心操作**：${tip.switchTip}
- **为什么必须选 Rule（规则）模式？** 如果误选“全局（Global）”，微信、淘宝、B 站等国内服务也会绕道海外节点，导致国内网页变慢并浪费套餐流量。

### 第四步：AI 工具分流与晚高峰节点测试

![步骤四：AI工具分流与晚高峰延迟验证](/img/guides/step-4-ai-verify.svg)

- **ChatGPT / Claude / Gemini 地区要求**：多数 AI 服务未对香港区域开放。如遇地区不可用提示，请在 **${c.name}** 节点列表切换至 **美国、新加坡、日本或台湾节点**。
- **晚高峰验证**：建议在每天 **20:30–22:30** 晚高峰时段打开 YouTube 4K 视频或运行终端测试连续稳定性，不要仅看凌晨的测速数值。

## 三、 常见报错与快速排错清单

1. **导入订阅时提示网络错误 / 获取失败**：请先关闭电脑或手机上旧的代理开关（防止“套娃循环代理”），再点击更新订阅；若主域名被屏蔽，可在机场面板复制「备用订阅链接」。
2. **测速有延迟（ms），但浏览器打不开网页**：检查设备系统时间是否开启“自动设置时间”（TLS/VLESS 握手要求误差小于 90 秒），并确认未与其他代理插件冲突。
3. **更多故障指南**：完整排错手册请查看 [网络故障诊断百科](/article/troubleshooting-guide/)。

## 四、 同类客户端独立图文指南

| 客户端名称 | 支持平台 | 底层内核 | 独立图文页面 |
| :--- | :--- | :--- | :--- |
${peers.map((p) => `| **${p.name}** | ${p.platforms.join(' / ')} | ${p.core} | [查看图文教程](/clients/${p.slug}/) |`).join('\n')}

返回 [代理客户端兼容性查询中心](/clients/) · 查看 [2027 机场完整排行榜](/airport/)
`
  fs.writeFileSync(path.join(outDir, `${c.slug}.md`), md, 'utf8')
}

console.log('Generated 12 illustrated client tutorials.')
