<script setup lang="ts">
import services from '../../../src/data/services.json'
import clientsData from '../../../src/data/clients.json'

interface ServiceItem {
  rank: number
  id: string
  name: string
  price: string
  line: string
}

const list = services as ServiceItem[]
const clients = clientsData as Array<{ name: string; slug: string; platforms: string[] }>

function reviewHref(id: string) {
  if (id === 'shandianshu') return '/blog/shandianshu-review/'
  if (id === 'dalaoyun') return '/blog/dalaoyun-review/'
  return `/blog/${id}/`
}
</script>

<template>
  <div class="html-sitemap">
    <h2>一、 核心决策与功能工具页</h2>
    <ul>
      <li><a href="/">首页 · 2027翻墙百科评测流</a></li>
      <li><a href="/airport/">2027 机场推荐排行榜与消费决策中心（23家完整榜单）</a></li>
      <li><a href="/prices/">2027 机场套餐价格排行榜与预算指南</a></li>
      <li><a href="/clients/">代理客户端数据库与兼容性查询中心</a></li>
      <li><a href="/stats/">SEO / GEO / AEO 关键词增长矩阵</a></li>
      <li><a href="/blog/archives/">评测文章时间归档</a> · <a href="/blog/tags/">全站标签索引</a></li>
    </ul>

    <h2>二、 23 家机场品牌独立评测与档案（Rank 1 – 23）</h2>
    <ul class="brand-grid">
      <li v-for="item in list" :key="item.id">
        <a :href="reviewHref(item.id)">#{{ item.rank }} {{ item.name }}（{{ item.price }} · {{ item.line }}）</a>
      </li>
    </ul>

    <h2>三、 12 款代理客户端独立指南</h2>
    <ul class="brand-grid">
      <li v-for="c in clients" :key="c.slug">
        <a :href="`/clients/${c.slug}/`">{{ c.name }}（{{ c.platforms.join(' / ') }}）</a>
      </li>
    </ul>

    <h2>四、 教程百科与故障诊断专题</h2>
    <ul>
      <li><a href="/article/tools-summary/">2027 科学上网客户端工具全景汇总</a></li>
      <li><a href="/article/desktop-guide/">Windows / macOS / Linux 桌面端配置指南（Clash Verge Rev）</a></li>
      <li><a href="/article/android-guide/">Android 手机端配置指南（Clash Meta for Android）</a></li>
      <li><a href="/blog/ios-guide/">2027 iOS 苹果手机客户端配置指南（Shadowrocket / Clash Mi）</a></li>
      <li><a href="/article/protocols-guide/">VLESS 协议与 IEPL / IPLC 专线技术科普</a></li>
      <li><a href="/article/ai-streaming-guide/">ChatGPT / Claude / Gemini 与 4K 流媒体解锁指南</a></li>
      <li><a href="/article/troubleshooting-guide/">网络故障诊断百科：节点超时、订阅失败与 DNS 排查</a></li>
      <li><a href="/article/vpn-vs-proxy/">VPN 与机场代理的区别、游戏加速器对比指南</a></li>
    </ul>

    <h2>四、 风险情报与合规披露</h2>
    <ul>
      <li><a href="/scamvpn/sample-risk/">2027 机场跑路特征识别与防坑指南</a></li>
      <li><a href="/about/">关于 2027翻墙百科 与评测方法论</a></li>
      <li><a href="/editorial-policy/">编辑政策</a> · <a href="/affiliate-disclosure/">推广披露</a> · <a href="/corrections/">更正记录</a></li>
    </ul>
  </div>
</template>

<style scoped>
.brand-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 6px 16px;
}
</style>
