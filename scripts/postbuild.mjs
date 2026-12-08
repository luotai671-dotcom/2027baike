import fs from 'node:fs'
import path from 'node:path'

const rootDir = process.cwd()
const distDir = path.join(rootDir, 'docs', '.vuepress', 'dist')

function copyDir(src, dest, isRoot = false) {
  fs.mkdirSync(dest, { recursive: true })
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (isRoot && entry.name === 'index.html') continue
    const s = path.join(src, entry.name)
    const d = path.join(dest, entry.name)
    if (entry.isDirectory()) {
      copyDir(s, d, false)
    } else {
      fs.copyFileSync(s, d)
    }
  }
}

// 1. 若首页 SSR 的 vp-post-list 为空，从 blog/index.html 注入预渲染列表，确保无 JS 环境下也显示文章流
function hydrateHomeStaticHtml(htmlPath, blogHtmlPath) {
  if (!fs.existsSync(htmlPath) || !fs.existsSync(blogHtmlPath)) return
  let idx = fs.readFileSync(htmlPath, 'utf8')
  const blog = fs.readFileSync(blogHtmlPath, 'utf8')

  const emptyListMarker = '<div class="vp-post-list"'
  const idxListStart = idx.indexOf(emptyListMarker)
  const blogListStart = blog.indexOf(emptyListMarker)
  if (idxListStart !== -1 && blogListStart !== -1) {
    const idxAsideStart = idx.indexOf('<div class="vp-posts-aside"', idxListStart)
    const blogAsideStart = blog.indexOf('<div class="vp-posts-aside"', blogListStart)
    if (idxAsideStart !== -1 && blogAsideStart !== -1) {
      idx =
        idx.slice(0, idxListStart) +
        blog.slice(blogListStart, blogAsideStart) +
        idx.slice(idxAsideStart)
    }
  }

  // 同时补齐右侧 .vp-posts-nav（标签/分类/归档统计入口）
  const navMarker = '<div class="vp-posts-nav"'
  if (!idx.includes(navMarker) && blog.includes(navMarker)) {
    const blogNavStart = blog.indexOf(navMarker)
    const blogExtractStart = blog.indexOf('<div class="vp-posts-extract"', blogNavStart)
    const idxExtractStart = idx.indexOf('<div class="vp-posts-extract"')
    if (blogExtractStart !== -1 && idxExtractStart !== -1) {
      // blogNavStart 到 blogExtractStart 之间包含 vp-posts-aside 的闭合 div，直接提取 vp-posts-nav 块
      const blogNavChunk = blog.slice(blogNavStart, blogExtractStart)
      const asideEndIdx = idx.lastIndexOf('</div>', idxExtractStart)
      if (asideEndIdx !== -1) {
        idx = idx.slice(0, asideEndIdx) + blogNavChunk.replace(/<\/div>\s*$/, '') + idx.slice(asideEndIdx)
      }
    }
  }

  fs.writeFileSync(htmlPath, idx, 'utf8')
}

// 2. 将 HTML 中的根绝对路径（/assets/、/img/、页面链接）转换为相对当前 HTML 的路径，兼容 file:// 双击预览与 HTTP 托管
const services = JSON.parse(fs.readFileSync(path.join(rootDir, 'src/data/services.json'), 'utf8'))
const clients = JSON.parse(fs.readFileSync(path.join(rootDir, 'src/data/clients.json'), 'utf8'))
const affiliate = JSON.parse(fs.readFileSync(path.join(rootDir, 'src/data/affiliate.json'), 'utf8'))
const affiliateUrls = new Set(services.map((s) => s.url))
const skipDirs = new Set(['node_modules', 'docs', 'workers', 'scripts', 'src', '.git'])

function collectBlogPosts() {
  const blogSrcDir = path.join(rootDir, 'docs', 'blog')
  const items = []
  function walk(dir) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, ent.name)
      if (ent.isDirectory()) walk(full)
      else if (ent.name.endsWith('.md')) {
        const raw = fs.readFileSync(full, 'utf8')
        const fm = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)
        if (!fm) continue
        const meta = fm[1]
        const title = (meta.match(/^title:\s*(.+)$/m) || [])[1]?.trim() || ent.name
        const permalink = (meta.match(/^permalink:\s*(.+)$/m) || [])[1]?.trim() || ''
        const createTime = (meta.match(/^createTime:\s*(.+)$/m) || [])[1]?.trim() || ''
        const tagMatches = [...(meta.match(/^tags:\s*\r?\n((?:\s+-\s+.+\r?\n?)+)/m)?.[1] || '').matchAll(/^\s+-\s+(.+)$/gm)]
        const tags = tagMatches.map((m) => m[1].trim()).slice(0, 4)
        const body = raw.slice(fm[0].length)
        const plainTotal = body.replace(/\[([^\]]+)\]\([^)]+\)(\{[^}]*\})?/g, '$1').replace(/[#>*`|_\s-]/g, '').length
        const moreIdx = body.indexOf('<!-- more -->')
        const excerptRaw = moreIdx !== -1 ? body.slice(0, moreIdx) : body.slice(0, 420)
        const excerpt = excerptRaw
          .replace(/\[([^\]]+)\]\([^)]+\)(\{[^}]*\})?/g, '$1')
          .replace(/[#>*`]/g, '')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 280)
        if (permalink) items.push({ title, permalink, createTime, tags, wordCount: plainTotal, excerpt })
      }
    }
  }
  if (fs.existsSync(blogSrcDir)) walk(blogSrcDir)
  return items.sort((a, b) => (b.createTime || '').localeCompare(a.createTime || ''))
}
const allBlogPosts = collectBlogPosts()

function enforceAffiliateAttrs(html) {
  return html.replace(/<a\s+([^>]*href="([^"]+)"[^>]*)>/g, (full, attrs, href) => {
    const cleanHref = href.replace(/&amp;/g, '&')
    const isAff = [...affiliateUrls].some((u) => cleanHref.startsWith(u.split('#')[0]))
    if (!isAff) return full
    let next = attrs.replace(/\s*rel="[^"]*"/g, '').replace(/\s*target="[^"]*"/g, '')
    return `<a ${next.trim()} target="_blank" rel="nofollow sponsored noopener">`
  })
}

function unwrapPostListTemplates(html) {
  return html.replace(/<template>(<div class="vp-post-item"[\s\S]*?)<\/template>/g, '$1')
}

function buildMatrixFooterHtml(prefix) {
  return `<footer class="vp-footer site-footer" aria-label="Site footer">
    <style>
      .site-footer{padding:40px 20px 28px!important;border-top:1px solid #dbeafe!important;background:linear-gradient(180deg,#f8fafc 0%,#ffffff 100%)!important;color:#64748b!important;font-size:13px!important;text-align:left!important;}
      .footer-inner{max-width:1320px;margin:0 auto;}
      .footer-matrix{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:18px;padding-bottom:26px;border-bottom:1px solid #e2e8f0;}
      .footer-col{background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:16px;display:flex;flex-direction:column;justify-content:space-between;}
      .footer-col-head{display:flex;align-items:center;gap:8px;margin:0 0 12px;font-size:14px;font-weight:700;color:#1e3a8a;}
      .footer-col-head svg{width:16px;height:16px;color:#0f766e;flex-shrink:0;}
      .footer-links{list-style:none;margin:0;padding:0;display:grid;gap:7px;}
      .footer-links a{color:#475569;font-size:13px;text-decoration:none!important;}
      .footer-links a:hover{color:#0f766e;text-decoration:underline!important;}
      .footer-col-more{margin-top:14px;padding-top:10px;border-top:1px dashed #e2e8f0;display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:600;color:#0f766e;text-decoration:none!important;}
      .footer-col-more:hover{color:#1e3a8a;}
      .footer-bottom{padding-top:18px;text-align:center;line-height:1.8;}
      @media(max-width:1100px){.footer-matrix{grid-template-columns:repeat(3,minmax(0,1fr));}}
      @media(max-width:720px){.footer-matrix{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;}}
      @media(max-width:480px){.footer-matrix{grid-template-columns:1fr;}}
    </style>
    <div class="footer-inner">
      <div class="footer-matrix">
        <div class="footer-col">
          <div>
            <h4 class="footer-col-head"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg><span>按预算与用途直选</span></h4>
            <ul class="footer-links">
              <li><a href="${prefix}blog/2027-jichang-tuijian-8yuan/index.html">8元入门轻享方案</a></li>
              <li><a href="${prefix}blog/2027-jichang-tuijian-15yuan/index.html">15元主力均衡专线</a></li>
              <li><a href="${prefix}blog/2027-jichang-tuijian-20yuan/index.html">20元+高规格大流量</a></li>
              <li><a href="${prefix}prices/index.html">7元–30元价位梯度榜</a></li>
              <li><a href="${prefix}blog/2027-jichang-tuijian-ai/index.html">ChatGPT/Claude 办公专享</a></li>
              <li><a href="${prefix}blog/2027-jichang-tuijian-4k/index.html">4K 流媒体追剧加速</a></li>
              <li><a href="${prefix}blog/2027-jichang-tuijian-beiyong/index.html">双线冗余备用组合</a></li>
              <li><a href="${prefix}blog/2027-jichang-tuijian-tiktok/index.html">TikTok 与出海运营</a></li>
            </ul>
          </div>
          <a class="footer-col-more" href="${prefix}airport/index.html"><span>全部 23 家榜单</span><span>→</span></a>
        </div>
        <div class="footer-col">
          <div>
            <h4 class="footer-col-head"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg><span>精选品牌实测档案</span></h4>
            <ul class="footer-links">
              <li><a href="${prefix}blog/shandianshu-review/index.html">Rank 1 主推：闪电鼠</a></li>
              <li><a href="${prefix}blog/dalaoyun-review/index.html">Rank 2 稳健：大佬云</a></li>
              <li><a href="${prefix}blog/yunjiexian/index.html">Rank 3 优选：云界线</a></li>
              <li><a href="${prefix}blog/liulianyun/index.html">Rank 4 轻享：榴莲云</a></li>
              <li><a href="${prefix}blog/huanqiuti/index.html">Rank 5 双线：环球梯</a></li>
              <li><a href="${prefix}blog/shenxing/index.html">Rank 6 高速：神行加速</a></li>
              <li><a href="${prefix}blog/top-cheap-airports-2027/index.html">前六名横评对比</a></li>
              <li><a href="${prefix}blog/2027-jichang-tuijian-youhuima/index.html">23 家优惠码汇总</a></li>
            </ul>
          </div>
          <a class="footer-col-more" href="${prefix}blog/index.html"><span>60 篇深度档案</span><span>→</span></a>
        </div>
        <div class="footer-col">
          <div>
            <h4 class="footer-col-head"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg><span>安全防坑与决策百科</span></h4>
            <ul class="footer-links">
              <li><a href="${prefix}blog/2027-jichang-tuijian-xinshou/index.html">零基础五分钟上手</a></li>
              <li><a href="${prefix}scamvpn/sample-risk/index.html">跑路前兆识别手册</a></li>
              <li><a href="${prefix}blog/2027-jichang-tuijian-fangpaolu/index.html">避开一元与长年付陷阱</a></li>
              <li><a href="${prefix}article/vpn-vs-proxy/index.html">VPN 与代理本质差异</a></li>
              <li><a href="${prefix}blog/kaopu-jichang-shibie/index.html">靠谱梯子五维核验</a></li>
              <li><a href="${prefix}blog/tizi-tuijian-duoshebei/index.html">多设备协同与限速防坑</a></li>
            </ul>
          </div>
          <a class="footer-col-more" href="${prefix}scamvpn/sample-risk/index.html"><span>风险预警中心</span><span>→</span></a>
        </div>
        <div class="footer-col">
          <div>
            <h4 class="footer-col-head"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg><span>传输技术与客户端库</span></h4>
            <ul class="footer-links">
              <li><a href="${prefix}article/protocols-guide/index.html">VLESS 与专线原理解析</a></li>
              <li><a href="${prefix}blog/2027-jichang-tuijian-iepl/index.html">IEPL 低延迟技术解析</a></li>
              <li><a href="${prefix}blog/2027-jichang-tuijian-iplc/index.html">IPLC 私有电路科普</a></li>
              <li><a href="${prefix}clients/clash-verge-rev/index.html">PC 端 Clash Verge 图文</a></li>
              <li><a href="${prefix}clients/shadowrocket/index.html">iOS 小火箭图文配置</a></li>
              <li><a href="${prefix}clients/v2rayng/index.html">Android v2rayNG 省电</a></li>
              <li><a href="${prefix}blog/2027-jichang-tuijian-mac/index.html">Mac M 系列芯片适配</a></li>
              <li><a href="${prefix}clients/openclash/index.html">OpenWrt 软路由透明代理</a></li>
            </ul>
          </div>
          <a class="footer-col-more" href="${prefix}clients/index.html"><span>12 款客户端库</span><span>→</span></a>
        </div>
        <div class="footer-col">
          <div>
            <h4 class="footer-col-head"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg><span>排错指南与站点服务</span></h4>
            <ul class="footer-links">
              <li><a href="${prefix}article/troubleshooting-guide/index.html">节点超时与订阅失败修复</a></li>
              <li><a href="${prefix}article/ai-streaming-guide/index.html">AI 地区限制与防风控</a></li>
              <li><a href="${prefix}blog/2027-jichang-tuijian-github/index.html">GitHub 与终端 TUN 加速</a></li>
              <li><a href="${prefix}about/index.html">客观规格分评测方法</a></li>
              <li><a href="${prefix}affiliate-disclosure/index.html">推广佣金披露与免责</a></li>
              <li><a href="${prefix}sitemap/index.html">HTML 全站索引地图</a></li>
              <li><a href="${prefix}corrections/index.html">参数勘误与商务联系</a></li>
            </ul>
          </div>
          <a class="footer-col-more" href="${prefix}stats/index.html"><span>全站专题地图</span><span>→</span></a>
        </div>
      </div>
      <div class="footer-bottom">
        <p>© 2027 2027翻墙百科（2027fanqiangbk.vip） · 站长 Telegram：<a href="https://t.me/ace668811" target="_blank" rel="noopener noreferrer">@ace668811</a></p>
        <p>声明：本站仅作客观信息整理与评测方法论展示，含推广链接，通过链接注册可能为本站带来佣金。不冒充官方，不承诺退款、隐私、安全及服务质量。</p>
      </div>
    </div>
  </footer>`
}

function rewriteRelativePaths(dir, baseDir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory() && skipDirs.has(entry.name)) continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      rewriteRelativePaths(full, baseDir)
      continue
    }
    if (!entry.name.endsWith('.html')) continue

    const relDir = path.relative(baseDir, path.dirname(full))
    const depth = relDir ? relDir.split(path.sep).length : 0
    const prefix = depth === 0 ? './' : '../'.repeat(depth)

    let html = fs.readFileSync(full, 'utf8')
    html = enforceAffiliateAttrs(html)
    html = unwrapPostListTemplates(html)

    // 静态资源 /assets/... 和 /img/...
    html = html.replace(/(href|src)="\/(assets|img)\//g, `$1="${prefix}$2/`)

    // 站内链接 href="/..." -> 相对路径指向对应 index.html（兼容 file://）
    html = html.replace(/href="\/([^"#?]*\/)"/g, (_, p) => `href="${prefix}${p}index.html"`)
    html = html.replace(/href="\/"/g, `href="${prefix}index.html"`)

    // 同步 5 栏 SEO 矩阵页脚到所有 Plume 子页面
    if (html.includes('<footer class="vp-footer"')) {
      html = html.replace(/<footer class="vp-footer"[\s\S]*?<\/footer>/, () => buildMatrixFooterHtml(prefix))
    }

    // 为含交互组件或 Plume 导航栏的页面注入 file:// 降级脚本，同步横向客户端 Mega Menu 与组件交互
    if (
      html.includes('vp-navbar-menu') ||
      html.includes('vp-post-list') ||
      html.includes('brand-compare') ||
      html.includes('brand-rankings') ||
      html.includes('calc-box') ||
      html.includes('price-board') ||
      html.includes('client-matrix')
    ) {
      const fallbackScript = buildFileFallbackScript(prefix)
      if (!html.includes('__FILE_INTERACTIVE_FALLBACK__')) {
        html = html.replace('</body>', () => fallbackScript + '</body>')
      }
    }

    fs.writeFileSync(full, html, 'utf8')
  }
}

function buildFileFallbackScript(prefix) {
  const payload = JSON.stringify({ services, clients, affiliate, prefix, posts: allBlogPosts })
  return `<script id="__FILE_INTERACTIVE_FALLBACK__">
(function () {
  var DATA = ${payload};
  var list = DATA.services;
  var clients = DATA.clients;
  var aff = DATA.affiliate;
  var prefix = DATA.prefix;

  function reviewHref(item) {
    if (item.id === 'shandianshu') return prefix + 'blog/shandianshu-review/index.html';
    if (item.id === 'dalaoyun') return prefix + 'blog/dalaoyun-review/index.html';
    return prefix + 'blog/' + item.id + '/index.html';
  }

  // 0. 同步首页导航栏配色与横向「客户端库 ▾」Mega Menu 到所有 Plume 子页面（file:// 与 HTTP 通用）
  (function syncClientMegaMenu() {
    var navMenu = document.querySelector('.vp-navbar-menu');
    if (!navMenu || navMenu.querySelector('.sync-nav-dropdown')) return;
    var links = navMenu.querySelectorAll('a.navbar-menu-link');
    var targetLink = null;
    links.forEach(function (a) {
      if (a.textContent && a.textContent.indexOf('客户端库') !== -1) targetLink = a;
    });

    if (!document.getElementById('__SYNC_MEGA_STYLE__')) {
      var st = document.createElement('style');
      st.id = '__SYNC_MEGA_STYLE__';
      st.textContent =
        '.vp-navbar{border-bottom:1px solid #dbeafe!important;box-shadow:0 2px 12px rgba(30,58,138,.05)!important;}' +
        '.vp-navbar .content,.vp-navbar .content-body,.vp-navbar-menu{overflow:visible!important;}' +
        '.vp-navbar-menu{gap:6px!important;align-items:center!important;}' +
        '.vp-navbar-menu a.navbar-menu-link{padding:6px 12px!important;border-radius:8px!important;font-weight:600!important;font-size:14px!important;line-height:1.4!important;color:#1e293b!important;transition:all .18s ease!important;}' +
        '.vp-navbar-menu a.navbar-menu-link:hover,.vp-navbar-menu a.navbar-menu-link.active{background:#eff6ff!important;color:#1e3a8a!important;}' +
        '.vp-navbar-menu a.navbar-menu-link[href*="airport"]{background:linear-gradient(135deg,#1e3a8a 0%,#0f766e 100%)!important;color:#ffffff!important;box-shadow:0 2px 8px rgba(30,58,138,.22)!important;}' +
        '.vp-navbar-menu a.navbar-menu-link[href*="airport"]:hover{opacity:.92!important;color:#ffffff!important;}' +
        '.vp-navbar-menu a.navbar-menu-link[href*="scamvpn"]:hover{background:#fffbeb!important;color:#b45309!important;}' +
        '.vp-post-list .vp-post-item{padding:22px 24px!important;border:1px solid #e2e8f0!important;border-radius:14px!important;background:#ffffff!important;margin-bottom:16px!important;box-shadow:0 2px 10px rgba(15,23,42,.03)!important;transition:border-color .18s ease,box-shadow .18s ease!important;}' +
        '.vp-post-list .vp-post-item:hover{border-color:#93c5fd!important;box-shadow:0 6px 20px rgba(30,58,138,.08)!important;}' +
        '.vp-post-list .vp-post-item h3{margin:0 0 10px!important;font-size:1.25rem!important;font-weight:800!important;line-height:1.45!important;}' +
        '.vp-post-list .vp-post-item h3 a{color:#1e3a8a!important;text-decoration:none!important;}' +
        '.vp-post-list .vp-post-item h3 a:hover{color:#0f766e!important;text-decoration:underline!important;}' +
        '.vp-post-list .vp-post-item .post-meta{display:flex!important;flex-wrap:wrap!important;gap:10px 14px!important;align-items:center!important;margin-bottom:12px!important;font-size:13px!important;color:#64748b!important;}' +
        '.vp-post-list .vp-post-item .post-tags-inline{display:inline-flex!important;flex-wrap:wrap!important;gap:6px!important;}' +
        '.vp-post-list .vp-post-item .post-tag-pill{padding:2px 8px!important;border-radius:999px!important;background:#eff6ff!important;color:#1e3a8a!important;font-size:12px!important;font-weight:600!important;}' +
        '.vp-post-list .vp-post-item .excerpt{font-size:14.5px!important;line-height:1.75!important;color:#334155!important;}' +
        '.vp-post-list .vp-post-item .read-more-row{margin-top:12px!important;display:flex!important;justify-content:flex-end!important;}' +
        '.vp-post-list .vp-post-item .read-more-btn{display:inline-block!important;padding:5px 14px!important;border-radius:8px!important;background:#f0fdfa!important;border:1px solid #99f6e4!important;color:#0f766e!important;font-size:13px!important;font-weight:600!important;text-decoration:none!important;}' +
        '.vp-post-list .vp-post-item .read-more-btn:hover{background:#0f766e!important;color:#ffffff!important;}' +
        '.sync-nav-dropdown{position:relative;display:inline-flex;align-items:center;}' +
        '.sync-nav-menu{display:none;position:absolute;top:100%;left:50%;transform:translateX(-50%);width:560px;max-width:calc(100vw - 32px);background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:10px;box-shadow:0 12px 30px rgba(15,23,42,.12);z-index:120;}' +
        '.sync-nav-dropdown:hover .sync-nav-menu,.sync-nav-dropdown:focus-within .sync-nav-menu{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;}' +
        '.sync-nav-menu a{padding:8px 10px;border-radius:8px;font-size:13px;color:#0f172a;background:#f8fafc;border:1px solid transparent;text-decoration:none!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}' +
        '.sync-nav-menu a:hover{background:#eff6ff;border-color:#bfdbfe;color:#1e3a8a;}' +
        '.sync-nav-menu a:first-child,.sync-nav-menu a:last-child{grid-column:1/-1;text-align:center;font-weight:700;color:#1e3a8a;background:#eff6ff;}' +
        '.sync-nav-menu a.platform-link{font-weight:600;color:#0f766e;background:#f0fdfa;border-color:#ccfbf1;}' +
        '@media(max-width:640px){.sync-nav-menu{width:320px;left:0;transform:none;}.sync-nav-dropdown:hover .sync-nav-menu{grid-template-columns:repeat(2,minmax(0,1fr));}}';
      document.head.appendChild(st);
    }

    if (!targetLink) return;
    var wrap = document.createElement('div');
    wrap.className = 'sync-nav-dropdown';
    targetLink.parentNode.insertBefore(wrap, targetLink);
    var span = targetLink.querySelector('span');
    if (span) span.textContent = '客户端库 ▾';
    wrap.appendChild(targetLink);

    var menu = document.createElement('div');
    menu.className = 'sync-nav-menu';
    var items = [
      { text: '客户端兼容总览 (12款)', href: prefix + 'clients/index.html', cls: '' },
      { text: 'PC端 (Win/Mac/Linux)', href: prefix + 'article/desktop-guide/index.html', cls: 'platform-link' },
      { text: 'iOS 苹果手机教程', href: prefix + 'blog/ios-guide/index.html', cls: 'platform-link' },
      { text: 'Android 安卓教程', href: prefix + 'article/android-guide/index.html', cls: 'platform-link' }
    ];
    clients.forEach(function (c) {
      var label = c.name;
      if (c.slug === 'shadowrocket') label = 'Shadowrocket (小火箭)';
      if (c.slug === 'openclash') label = 'OpenClash (软路由)';
      items.push({ text: label, href: prefix + 'clients/' + c.slug + '/index.html', cls: '' });
    });
    items.push({ text: '2027 全平台工具全景汇总 →', href: prefix + 'article/tools-summary/index.html', cls: '' });

    menu.innerHTML = items.map(function (it) {
      return '<a' + (it.cls ? ' class="' + it.cls + '"' : '') + ' href="' + it.href + '">' + it.text + '</a>';
    }).join('');
    wrap.appendChild(menu);
  })();

  if (window.location.protocol !== 'file:') return;

  // 0.5 在 file:// 下展开 .vp-post-list 中的 <template> 文章卡片并支持原地分页切换
  (function unwrapPostList() {
    var postList = document.querySelector('.vp-post-list');
    if (!postList) return;
    var pager = postList.querySelector('nav');
    var posts = DATA.posts || [];
    var pageSize = 20;
    var totalPages = Math.max(1, Math.ceil(posts.length / pageSize));
    var mPage = window.location.pathname.match(new RegExp('/blog/page/(\\\\d+)/'));
    var curPage = mPage ? Math.min(totalPages, Math.max(1, Number(mPage[1]))) : 1;

    function renderBlogPage(p) {
      curPage = p;
      postList.querySelectorAll('.vp-post-item').forEach(function (el) { el.remove(); });
      var slice = posts.slice((p - 1) * pageSize, p * pageSize);
      slice.forEach(function (item) {
        var div = document.createElement('div');
        div.className = 'vp-post-item';
        var href = prefix + item.permalink.replace(/^\\//, '') + 'index.html';
        var mins = Math.max(1, Math.round((item.wordCount || 1500) / 300));
        var tagsHtml = (item.tags || []).map(function (t) {
          return '<span class="post-tag-pill">' + t + '</span>';
        }).join('');
        div.innerHTML =
          '<div class="post-item-content">' +
          '<h3><a class="vp-link link" href="' + href + '">' + item.title + '</a></h3>' +
          '<div class="post-meta">' +
          '<span>📅 ' + (item.createTime || '').slice(0, 10) + '</span>' +
          '<span>📖 约 ' + (item.wordCount || 1800) + ' 字 · ' + mins + ' 分钟</span>' +
          (tagsHtml ? '<span class="post-tags-inline">' + tagsHtml + '</span>' : '') +
          '</div>' +
          '<div class="vp-doc excerpt"><p>' + (item.excerpt || '') + '...</p></div>' +
          '<div class="read-more-row"><a class="read-more-btn" href="' + href + '">阅读完整评测与指南 →</a></div>' +
          '</div>';
        if (pager) postList.insertBefore(div, pager);
        else postList.appendChild(div);
      });
      if (pager) {
        pager.querySelectorAll('button').forEach(function (btn) {
          var t = (btn.textContent || '').trim();
          if (new RegExp('^\\\\d+$').test(t)) {
            btn.classList.toggle('active', Number(t) === curPage);
          }
        });
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    if (posts.length) {
      renderBlogPage(curPage);
    }

    if (pager && posts.length) {
      pager.querySelectorAll('button, a').forEach(function (el) {
        var txt = (el.textContent || '').trim();
        el.addEventListener('click', function (e) {
          e.preventDefault();
          e.stopPropagation();
          var targetPage = curPage;
          if (new RegExp('^\\\\d+$').test(txt)) targetPage = Number(txt);
          else if (txt.indexOf('上一页') !== -1 && curPage > 1) targetPage = curPage - 1;
          else if (txt.indexOf('下一页') !== -1 && curPage < totalPages) targetPage = curPage + 1;
          else return;
          if (targetPage >= 1 && targetPage <= totalPages) {
            renderBlogPage(targetPage);
          }
        });
      });
    }
  })();

  // 1. 品牌横向对比器
  document.querySelectorAll('.brand-compare').forEach(function (box) {
    var selected = ['shandianshu', 'dalaoyun', 'yunjiexian'];
    var tip = box.querySelector('.compare-tip');
    var chips = box.querySelectorAll('.pick-chip');
    var table = box.querySelector('.compare-table');
    if (!chips.length || !table) return;

    function renderCompare() {
      var items = list.filter(function (s) { return selected.indexOf(s.id) !== -1; });
      if (tip) tip.textContent = '选择 2–4 个品牌进行横向参数对比（当前已选 ' + items.length + ' 个）：';
      chips.forEach(function (btn, idx) {
        var item = list[idx];
        if (item) btn.classList.toggle('active', selected.indexOf(item.id) !== -1);
      });
      var thead = '<thead><tr><th>对比维度</th>' + items.map(function (i) {
        return '<th>#' + i.rank + ' ' + i.name + '</th>';
      }).join('') + '</tr></thead>';
      var tbody = '<tbody>' +
        '<tr><td>起步价格</td>' + items.map(function (i) { return '<td><strong>' + i.price + '</strong></td>'; }).join('') + '</tr>' +
        '<tr><td>专线架构</td>' + items.map(function (i) { return '<td>' + i.line + '</td>'; }).join('') + '</tr>' +
        '<tr><td>传输协议</td>' + items.map(function (i) { return '<td>' + i.protocol + '</td>'; }).join('') + '</tr>' +
        '<tr><td>专属优惠码</td>' + items.map(function (i) { return '<td>' + (i.coupon ? '<code>' + i.coupon + '</code>' : '—') + '</td>'; }).join('') + '</tr>' +
        '<tr><td>适用场景</td>' + items.map(function (i) { return '<td>' + i.scenarios.join(' / ') + '</td>'; }).join('') + '</tr>' +
        '<tr><td>直达入口</td>' + items.map(function (i) { return '<td><a href="' + i.url + '" target="_blank" rel="' + aff.rel + '">官网注册 →</a></td>'; }).join('') + '</tr>' +
        '</tbody>';
      table.innerHTML = thead + tbody;
    }

    chips.forEach(function (btn, idx) {
      btn.addEventListener('click', function () {
        var item = list[idx];
        if (!item) return;
        var pos = selected.indexOf(item.id);
        if (pos !== -1) {
          if (selected.length <= 2) return;
          selected.splice(pos, 1);
        } else {
          if (selected.length >= 4) return;
          selected.push(item.id);
        }
        renderCompare();
      });
    });
  });

  // 2. 预算选型器
  document.querySelectorAll('.calc-box').forEach(function (box) {
    var selects = box.querySelectorAll('select');
    var resultsEl = box.querySelector('.calc-results');
    if (selects.length < 2 || !resultsEl) return;
    function renderCalc() {
      var budget = Number(selects[0].value) || 15;
      var need = selects[1].value || 'AI工具';
      var top3 = list.filter(function (i) { return i.priceNum <= budget; })
        .map(function (i) {
          var score = 100 - i.rank + (i.scenarios.indexOf(need) !== -1 ? 30 : 0) + (i.rank === 1 ? 15 : 0);
          return { item: i, score: score };
        })
        .sort(function (a, b) { return b.score - a.score; })
        .slice(0, 3)
        .map(function (x) { return x.item; });

      resultsEl.innerHTML = top3.map(function (i) {
        return '<div class="calc-card"><div><strong>#' + i.rank + ' ' + i.name + '</strong>' +
          '<span class="meta"> · ' + i.price + ' · ' + i.line + '</span>' +
          (i.coupon ? '<span class="meta"> · 优惠码 <code>' + i.coupon + '</code></span>' : '') +
          '</div><a href="' + i.url + '" target="_blank" rel="' + aff.rel + '">立即前往 →</a></div>';
      }).join('') + '<div class="meta">' + aff.disclosureText + '</div>';
    }
    selects[0].addEventListener('change', renderCalc);
    selects[1].addEventListener('change', renderCalc);
  });

  // 3. 23家排行榜筛选与复制优惠码
  document.querySelectorAll('.brand-rankings').forEach(function (box) {
    var input = box.querySelector('.filter-input');
    var selects = box.querySelectorAll('.filter-select');
    var cards = box.querySelectorAll('.brand-card');
    var summary = box.querySelector('.rank-summary strong');
    function filterCards() {
      var q = input ? input.value.trim().toLowerCase() : '';
      var line = selects[0] ? selects[0].value : 'all';
      var maxP = selects[1] ? Number(selects[1].value) : 0;
      var scen = selects[2] ? selects[2].value : 'all';
      var shown = 0;
      cards.forEach(function (card, idx) {
        var item = list[idx];
        if (!item) return;
        var ok = true;
        if (line === 'iepl' && item.line.indexOf('IEPL') === -1) ok = false;
        if (line === 'iplc' && item.line.indexOf('IPLC') === -1) ok = false;
        if (maxP > 0 && item.priceNum > maxP) ok = false;
        if (scen !== 'all' && item.scenarios.indexOf(scen) === -1) ok = false;
        if (q && (item.name + item.line + item.coupon + item.summary).toLowerCase().indexOf(q) === -1) ok = false;
        card.style.display = ok ? '' : 'none';
        if (ok) shown++;
      });
      if (summary) summary.textContent = String(shown);
    }
    if (input) input.addEventListener('input', filterCards);
    selects.forEach(function (s) { s.addEventListener('change', filterCards); });
    box.querySelectorAll('.coupon-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var code = (btn.querySelector('code') || {}).textContent || '';
        var span = btn.querySelector('span');
        if (navigator.clipboard && code) navigator.clipboard.writeText(code);
        if (span) {
          span.textContent = '已复制';
          setTimeout(function () { span.textContent = '点击复制'; }, 1800);
        }
      });
    });
  });

  // 4. 价格梯度榜专线过滤
  document.querySelectorAll('.price-board').forEach(function (box) {
    var sel = box.querySelector('select');
    var rows = box.querySelectorAll('tbody tr');
    if (!sel) return;
    sel.addEventListener('change', function () {
      var val = sel.value;
      rows.forEach(function (tr) {
        var line = (tr.children[4] || {}).textContent || '';
        var ok = val === 'all' || (val === 'iepl' && line.indexOf('IEPL') !== -1) || (val === 'iplc' && line.indexOf('IPLC') !== -1);
        tr.style.display = ok ? '' : 'none';
      });
    });
  });

  // 5. 客户端兼容性筛选
  document.querySelectorAll('.client-matrix').forEach(function (box) {
    var selects = box.querySelectorAll('select');
    var rows = box.querySelectorAll('tbody tr');
    if (selects.length < 2) return;
    function filterClients() {
      var plat = selects[0].value;
      var proto = selects[1].value;
      rows.forEach(function (tr, idx) {
        var c = clients[idx];
        if (!c) return;
        var ok = (plat === 'all' || c.platforms.indexOf(plat) !== -1) && (proto === 'all' || c.protocols.indexOf(proto) !== -1);
        tr.style.display = ok ? '' : 'none';
      });
    }
    selects[0].addEventListener('change', filterClients);
    selects[1].addEventListener('change', filterClients);
  });
})();
</script>`
}

hydrateHomeStaticHtml(path.join(distDir, 'index.html'), path.join(distDir, 'blog', 'index.html'))
hydrateHomeStaticHtml(
  path.join(distDir, 'en', 'index.html'),
  path.join(distDir, 'en', 'blog', 'index.html'),
)

// 先同步一份完整 dist 到根目录（保留自定义首页 index.html），再将根目录的静态 HTML 转为相对路径兼容双击打开
copyDir(distDir, rootDir, true)
rewriteRelativePaths(rootDir, rootDir)

// 为 /blog/page/2..N/ 生成真实物理静态页兜底，避免直接访问或刷新报 ERR_FILE_NOT_FOUND
const distBlogHtmlPath = path.join(distDir, 'blog', 'index.html')
if (fs.existsSync(distBlogHtmlPath)) {
  const totalPages = Math.max(1, Math.ceil(allBlogPosts.length / 20))
  const rawDistBlog = fs.readFileSync(distBlogHtmlPath, 'utf8')
  for (let p = 2; p <= totalPages; p++) {
    const pageDir = path.join(rootDir, 'blog', 'page', String(p))
    fs.mkdirSync(pageDir, { recursive: true })
    let pageHtml = enforceAffiliateAttrs(rawDistBlog)
    pageHtml = unwrapPostListTemplates(pageHtml)
    pageHtml = pageHtml.replace(/(href|src)="\/(assets|img)\//g, '$1="../../../$2/')
    pageHtml = pageHtml.replace(/href="\/([^"#?]*\/)"/g, (_, u) => `href="../../../${u}index.html"`)
    pageHtml = pageHtml.replace(/href="\/"/g, 'href="../../../index.html"')
    pageHtml = pageHtml.replace('</body>', () => buildFileFallbackScript('../../../') + '</body>')
    pageHtml = pageHtml.replace(/<footer class="vp-footer"[\s\S]*?<\/footer>/, () => buildMatrixFooterHtml('../../../'))
    fs.writeFileSync(path.join(pageDir, 'index.html'), pageHtml, 'utf8')
  }
}

console.log('Postbuild completed: root static files & relative paths updated.')
