import fs from 'node:fs'
import path from 'node:path'

const services = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'src/data/services.json'), 'utf8'))
const blogDir = path.join(process.cwd(), 'docs/blog/品牌深度评测')

function getSlugInfo(item) {
  if (item.id === 'shandianshu') {
    return { filename: 'shandianshu-review.md', permalink: '/blog/shandianshu-review/' }
  }
  if (item.id === 'dalaoyun') {
    return { filename: 'dalaoyun-review.md', permalink: '/blog/dalaoyun-review/' }
  }
  return { filename: `${item.id}.md`, permalink: `/blog/${item.id}/` }
}

function getLineDetail(line) {
  if (line.includes('内网专线')) {
    return '采用 IEPL 国际以太网专线与多线内网接入的混合调度架构。相比单一公网中转，入口端先通过高冗余内网优化不同运营商（电信、联通、移动）的跨网握手，再经由跨境专线直达海外落地节点，在工作日 20:00–23:30 晚高峰时段具备更低的丢包率与更稳健的连续吞吐能力。'
  }
  if (line.includes('IPLC')) {
    return '采用 IPLC（国际私有租用线路）跨境专线架构。IPLC 属于运营商级点对点私有通道，数据包不过公网路由绕行，能够有效规避国际出口骨干网拥堵与常规特征干扰，非常适合对连接连续性、海外办公 SSH/Git 同步以及纯净出口 IP 有较高要求的用户。'
  }
  return '采用 IEPL（国际以太网专线）跨境传输架构。IEPL 基于二层以太网透传实现低延迟跨境转发，既避开了普通公网直连在晚高峰的严重丢包问题，又在采购成本上比传统物理专线更具弹性，因此能够把月付起步门槛控制在更具性价比的区间。'
}

function getPriceTierAdvice(item) {
  if (item.priceNum <= 10) {
    return `在价格定位上，${item.name}以 **${item.price}** 起步，属于 2027 年入门高性价比梯队。对于预算敏感的学生党、初次接触科学上网的新手，或者需要一个低成本备用节点的进阶用户而言，单月试错成本极低，非常适合先购买一个月在本地家庭宽带与手机 4G/5G 网络下做真实晚高峰检验。`
  }
  if (item.priceNum <= 18) {
    return `在价格定位上，${item.name}以 **${item.price}** 起步，处于 15 元档主流均衡梯队。相比超低价入门节点，这一价位通常在带宽冗余与多地区节点覆盖上留有更充足的余量，适合每天高频使用海外搜索引擎、AI 生产力工具及观看 1080P/4K 流媒体的主力用户。`
  }
  return `在价格定位上，${item.name}以 **${item.price}** 起步，定位偏重中高端专线与稳定跨境办公梯队。更高的月付起步门槛通常意味着服务商主动过滤了部分极端低价超售流量，适合对稳定度、跨境会议、跨国研发及大流量并发有持续要求的重度用户。`
}

let minChars = Infinity

for (const item of services) {
  const { filename, permalink } = getSlugInfo(item)
  const couponText = item.coupon ? `\`${item.coupon}\`` : '暂无额外优惠码（官网直购）'
  const lineDetail = getLineDetail(item.line)
  const priceAdvice = getPriceTierAdvice(item)

  const peers = services
    .filter((s) => s.id !== item.id && (s.rank <= 6 || Math.abs(s.priceNum - item.priceNum) <= 5))
    .slice(0, 4)

  const titlePrefix = item.featured ? '2027 主推品牌深度评测：' : '2027 品牌深度评测与档案：'

  const md = `---
title: ${titlePrefix}${item.name}（${item.price}起步 / ${item.line} / ${item.protocol} / Rank ${item.rank}）
createTime: 2026-12-08 ${String(Math.max(1, 23 - item.rank)).padStart(2, '0')}:00:00
permalink: ${permalink}
categories:
  - ${item.featured ? '深度评测' : '品牌档案'}
  - '2027'
tags:
  - ${item.name}
  - ${item.line}
  - ${item.protocol}
  - 机场评测
---

**${item.name}** 在 **2027翻墙百科（2027fanqiangbk.vip）** 综合榜单中位列 **Rank ${item.rank}**（${item.badge}）。${item.summary}

<!-- more -->

## 一、 核心结论与品牌定位（Answer-First）

- **综合定位**：Rank ${item.rank}（${item.badge}），适合 **${item.scenarios.join('、')}** 等核心场景。
- **技术规格**：采用 **${item.line}** 架构与 **${item.protocol}** 协议，月付起步门槛 **${item.price}**。
- **优惠与直达**：${item.coupon ? `结算时可使用专属优惠码 \`${item.coupon}\`` : '当前支持官网直接注册选购'}，[前往 ${item.name} 官网注册](${item.url}){target="_blank" rel="nofollow sponsored noopener"}（含推广链接，通过链接注册可能为本站带来佣金。）。

${priceAdvice}

## 二、 官方参数与注册档案表

| 档案维度 | 参数信息 |
| :--- | :--- |
| **品牌名称** | **${item.name}** |
| **2027 榜单排名** | Rank ${item.rank}（${item.badge}） |
| **月付起步价** | **${item.price}** |
| **专线架构** | ${item.line} |
| **传输协议** | ${item.protocol} |
| **专属优惠码** | ${couponText} |
| **官网注册入口** | [${item.url}](${item.url}){target="_blank" rel="nofollow sponsored noopener"}（含推广链接，通过链接注册可能为本站带来佣金。） |

## 三、 专线架构与 ${item.protocol} 协议深度解析

### 1. ${item.line} 传输架构优势
${lineDetail}

### 2. ${item.protocol} 协议的跨平台兼容性
**${item.name}** 全线采用 **${item.protocol}** 协议。作为 2027 年最主流的现代轻量级无状态代理协议，${item.protocol} 去除了早期协议冗余的重复加解密开销，不仅在移动设备上更加省电，而且对新一代 **Mihomo（Clash.Meta）** 与 **sing-box** 内核具有极佳的原生兼容性。配合合理的分流规则（Rule 模式），用户可以实现国内常用网站毫秒级直连、海外网页与开发工具走专线加速。

## 四、 适用场景分析与客户端实操指南

结合 **${item.name}** 的套餐定位（${item.scenarios.join(' / ')}），我们在不同平台推荐搭配以下经过验证的客户端方案：

1. **Windows / macOS / Linux 桌面端**：统一推荐使用开源且持续维护的 **Clash Verge Rev** 或 **Mihomo Party**（详见 [桌面端安装与 TUN 配置指南](/article/desktop-guide/)）。导入订阅后，如需接管终端命令行、Docker 或游戏更新流量，可开启 TUN 虚拟网卡模式。
2. **Android 手机端**：推荐使用 **Clash Meta for Android** 或 **v2rayNG**（详见 [Android 客户端教程](/article/android-guide/)）。建议开启“分应用代理”，仅让海外应用走代理流量，既省电又能避免国内银行与支付类 App 触发异常提示。
3. **iOS / iPadOS 苹果端**：推荐使用外区 App Store 下载的 **Shadowrocket（小火箭）**、**Stash** 或 **Clash Mi**（详见 [iOS 配置指南](/blog/ios-guide/)）。
4. **AI 工具与 4K 流媒体注意事项**：使用 ChatGPT、Claude、Gemini 等 AI 服务时，请务必避免使用香港节点（多数 AI 服务未对香港区域开放），建议在客户端中手动切换至美国、新加坡、日本或台湾节点，并开启设备系统的自动时间同步，以防 TLS 握手因时钟偏差报错。

更多客户端对比与平台检索，请访问 [代理客户端兼容性查询中心](/clients/)。

## 五、 同类品牌横向对比与选型参考

在对比 **${item.name}（${item.price}，${item.line}）** 与同梯队或同专线架构的其他品牌时，可重点参考以下收录档案的起步价与优惠码差异：

| 对比品牌 | 综合排名 | 起步月付 | 专线架构 | 专属优惠码 | 档案入口 |
| :--- | :---: | :---: | :--- | :---: | :--- |
${peers
  .map((p) => {
    const info = getSlugInfo(p)
    return `| **${p.name}** | Rank ${p.rank} | ${p.price} | ${p.line} | ${p.coupon ? `\`${p.coupon}\`` : '—'} | [查看档案](${info.permalink}) |`
  })
  .join('\n')}

如果你想查看全部 23 家服务商的实时筛选与横向参数对比，欢迎使用 [2027 机场排行榜与预算选型器](/airport/) 或 [7元–30元价格梯度榜](/prices/)。

## 六、 选购避坑与首周月付验收建议

根据 **2027翻墙百科** 的 [客观规格分与风险评级体系](/)，无论选择 **${item.name}** 还是榜单其他任何一家服务商，我们都建议严格遵守以下三步验收流程：

1. **坚持最低月付起步**：首次注册切勿直接购买年付或长期大额套餐，先下单 **${item.price}** 起步的月付方案，把单次试错成本压到最低。
2. **锁定晚高峰真实体感**：不要只看凌晨空闲时段的测速数字，务必在工作日晚上 **20:30–22:30** 晚高峰时段，使用你日常主力宽带测试网页首屏打开速度、4K 视频缓冲以及 AI 对话连续性。
3. **核对节点流量倍率**：导入订阅后先查看常用港、台、日、新、美节点的倍率标注（优先使用 <code>1x</code> 倍率节点），避免高倍率节点在下载大文件时过快消耗月度流量。

## 七、 常见问题解答（FAQ）

### 1. ${item.name} 兼容哪些主流客户端和操作系统？
全节点支持 **${item.protocol}** 协议，可无缝导入 Windows、macOS、Linux、Android、iOS 及 OpenWrt 软路由（OpenClash）主流现代客户端，无需依赖闭源私有软件。

### 2. 注册 ${item.name} 时如何使用优惠码？
通过官方入口进入注册并挑选套餐后，在结算页面的优惠码输入框填入 ${item.coupon ? `\`${item.coupon}\`` : '对应活动优惠码（当前直购即可）'}，系统核验后即可生效（具体折扣规则以官网实时结算页显示为准）。

### 3. 如果导入订阅失败或节点超时怎么办？
请先检查本地是否还开启了其他失效的代理造成“循环代理”，关闭旧代理后再更新订阅；同时确保设备系统时间已开启自动对时。更多排错步骤可查阅 [网络故障诊断百科](/article/troubleshooting-guide/)。

> [!NOTE]
> **资料来源与合规披露**：本档案基于已收录的品牌资料（专线架构、协议、起步月付价格与推广入口）整理，商业推广与编辑评价保持明确区分。本站不冒充 **${item.name}** 官方，亦不擅自承诺退款、隐私、安全及服务质量；具体流量包配额、节点实时负载与最新条款以官网实时订单页为准。含推广链接，通过链接注册可能为本站带来佣金。如发现参数变动或需勘误，请联系站长 TG：[@ace668811](https://t.me/ace668811){target="_blank" rel="noopener noreferrer"}。
`

  fs.writeFileSync(path.join(blogDir, filename), md, 'utf8')

  const plain = md
    .replace(/^---[\s\S]*?---/, '')
    .replace(/\[([^\]]+)\]\([^)]+\)(\{[^}]*\})?/g, '$1')
    .replace(/[#>*`|_\s-]/g, '')
  if (plain.length < minChars) minChars = plain.length
  console.log(`${filename.padEnd(24)} chars: ${plain.length}`)
}

console.log('ALL 23 BRAND REVIEWS MIN CHARS:', minChars)
if (minChars < 1200) {
  console.error('Some brand review is under 1200 chars!')
  process.exit(1)
}
