import { defineNavbarConfig } from 'vuepress-theme-plume'

export const zhNavbar = defineNavbarConfig([
  {
    text: '23家机场榜',
    link: '/airport/',
    icon: 'material-symbols:flight-takeoff',
    items: [
      { text: '2027 完整排行榜 (23家)', link: '/airport/', icon: 'material-symbols:trophy-outline' },
      { text: '主推品牌：闪电鼠评测', link: '/blog/shandianshu-review/', icon: 'material-symbols:bolt' },
      { text: '前六名平价专线横评', link: '/blog/top-cheap-airports-2027/', icon: 'material-symbols:compare' },
      { text: 'Rank 2：大佬云档案', link: '/blog/dalaoyun-review/', icon: 'material-symbols:verified-outline' },
    ],
  },
  {
    text: '价格排行',
    link: '/prices/',
    icon: 'material-symbols:payments-outline',
    items: [
      { text: '7元–30元价格梯度榜', link: '/prices/', icon: 'material-symbols:payments-outline' },
      { text: '8元–15元高性价比横评', link: '/blog/top-cheap-airports-2027/', icon: 'material-symbols:savings-outline' },
    ],
  },
  {
    text: '客户端库',
    link: '/clients/',
    icon: 'material-symbols:devices-outline',
    items: [
      { text: '客户端兼容总览 (12款)', link: '/clients/', icon: 'material-symbols:devices-outline' },
      { text: 'PC端 (Win/Mac/Linux)', link: '/article/desktop-guide/', icon: 'material-symbols:desktop-windows-outline' },
      { text: 'iOS 苹果手机教程', link: '/blog/ios-guide/', icon: 'material-symbols:phone-iphone' },
      { text: 'Android 安卓教程', link: '/article/android-guide/', icon: 'material-symbols:android' },
      { text: '全平台工具汇总', link: '/article/tools-summary/', icon: 'ic:baseline-construction' },
      { text: 'Clash Verge Rev', link: '/clients/clash-verge-rev/', icon: 'material-symbols:desktop-windows-outline' },
      { text: 'Mihomo Party', link: '/clients/mihomo-party/', icon: 'material-symbols:desktop-windows-outline' },
      { text: 'FlClash', link: '/clients/flclash/', icon: 'material-symbols:devices' },
      { text: 'Clash Mi', link: '/clients/clash-mi/', icon: 'material-symbols:phone-iphone' },
      { text: 'v2rayN', link: '/clients/v2rayn/', icon: 'material-symbols:terminal' },
      { text: 'v2rayNG', link: '/clients/v2rayng/', icon: 'material-symbols:android' },
      { text: 'Shadowrocket (小火箭)', link: '/clients/shadowrocket/', icon: 'material-symbols:rocket-launch-outline' },
      { text: 'Stash', link: '/clients/stash/', icon: 'material-symbols:phone-iphone' },
      { text: 'sing-box', link: '/clients/sing-box/', icon: 'material-symbols:hub-outline' },
      { text: 'Hiddify', link: '/clients/hiddify/', icon: 'material-symbols:security' },
      { text: 'Karing', link: '/clients/karing/', icon: 'material-symbols:apps' },
      { text: 'OpenClash (软路由)', link: '/clients/openclash/', icon: 'material-symbols:router-outline' },
    ],
  },
  {
    text: '技术与场景',
    link: '/article/protocols-guide/',
    icon: 'material-symbols:hub-outline',
    items: [
      { text: 'VLESS与IEPL/IPLC科普', link: '/article/protocols-guide/', icon: 'material-symbols:hub-outline' },
      { text: 'AI与流媒体解锁指南', link: '/article/ai-streaming-guide/', icon: 'material-symbols:smart-toy-outline' },
      { text: '故障诊断百科', link: '/article/troubleshooting-guide/', icon: 'material-symbols:build-outline' },
      { text: 'VPN与机场区别对比', link: '/article/vpn-vs-proxy/', icon: 'material-symbols:compare-arrows' },
    ],
  },
  {
    text: '避坑情报',
    link: '/scamvpn/sample-risk/',
    icon: 'material-symbols:warning-outline',
    items: [
      { text: '2027 跑路特征与避坑', link: '/scamvpn/sample-risk/', icon: 'material-symbols:warning-outline' },
      { text: '推广披露与免责声明', link: '/affiliate-disclosure/', icon: 'material-symbols:policy-outline' },
      { text: '评测方法与关于本站', link: '/about/', icon: 'material-symbols:info-outline' },
    ],
  },
  {
    text: '教程文章',
    link: '/blog/',
    icon: 'material-symbols:article-outline',
    items: [
      { text: '全部品牌档案', link: '/blog/', icon: 'material-symbols:article-outline' },
      { text: '时间归档', link: '/blog/archives/', icon: 'material-symbols:archive-outline' },
      { text: '标签索引', link: '/blog/tags/', icon: 'material-symbols:tag' },
    ],
  },
  {
    text: '专题地图',
    link: '/stats/',
    icon: 'material-symbols:bar-chart-rounded',
    items: [
      { text: '全站专题与关键词地图', link: '/stats/', icon: 'material-symbols:bar-chart-rounded' },
      { text: 'HTML 网站地图', link: '/sitemap/', icon: 'material-symbols:map-outline' },
    ],
  },
])

export const enNavbar = defineNavbarConfig([
  { text: 'Blog', link: '/en/blog/', icon: 'material-symbols:home-rounded' },
  { text: '2027 Rankings', link: '/en/airport/', icon: 'material-symbols:flight-takeoff' },
  { text: 'Tools Guide', link: '/en/article/tools-summary/', icon: 'ic:baseline-construction' },
  { text: 'Archives', link: '/en/blog/archives/', icon: 'material-symbols:archive-outline' },
  { text: 'Tags', link: '/en/blog/tags/', icon: 'material-symbols:tag' },
  { text: 'About', link: '/en/about/', icon: 'material-symbols:info-outline' },
])
