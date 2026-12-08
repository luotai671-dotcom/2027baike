import fs from 'node:fs'
import { viteBundler } from '@vuepress/bundler-vite'
import { defineUserConfig } from 'vuepress'
import { plumeTheme } from 'vuepress-theme-plume'

const jsonLdSite = JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': 'https://2027fanqiangbk.vip/#website',
      url: 'https://2027fanqiangbk.vip/',
      name: '2027翻墙百科',
      description:
        '2027翻墙百科（2027fanqiangbk.vip）提供2027年机场推荐排行榜、闪电鼠等23家IEPL/IPLC专线机场实测对比、VLESS协议教程、AI/流媒体解锁指南与跑路风险情报。',
      inLanguage: 'zh-CN',
    },
    {
      '@type': 'Organization',
      '@id': 'https://2027fanqiangbk.vip/about/#org',
      name: '2027翻墙百科',
      url: 'https://2027fanqiangbk.vip/',
      logo: 'https://2027fanqiangbk.vip/img/logo.svg',
      sameAs: ['https://t.me/ace668811'],
    },
    {
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: '2027年性价比最高的主推机场是哪家？',
          acceptedAnswer: {
            '@type': 'Answer',
            text: '2027翻墙百科综合排名第一的主推品牌为闪电鼠，采用IEPL+内网专线与VLESS协议，8元/月起步，优惠码sd88。首次使用建议优先月付实测。',
          },
        },
        {
          '@type': 'Question',
          name: 'IEPL专线和IPLC专线有什么区别？',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'IPLC为点对点私有专线，IEPL为基于二层以太网透传的跨境专线，两者均不经过公网绕行，延迟低且晚高峰抗抖动能力强。',
          },
        },
      ],
    },
  ],
})

export default defineUserConfig({
  base: '/',
  lang: 'zh-CN',
  locales: {
    '/': {
      lang: 'zh-CN',
      title: '2027翻墙百科',
      description:
        '2027稳定机场推荐与梯子排行榜：8元起IEPL/IPLC专线实测、23家机场横向对比、ChatGPT/4K解锁与Clash/Shadowrocket防跑路教程。',
    },
    '/en/': {
      lang: 'en-US',
      title: '2027 Proxy & Airport Wiki',
      description:
        '2027 IEPL/IPLC proxy benchmarks, VLESS tutorials, AI unlocking guides and risk intelligence at 2027fanqiangbk.vip.',
    },
  },

  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/img/logo.svg' }],
    [
      'meta',
      {
        name: 'keywords',
        content:
          '2027翻墙百科,机场推荐,闪电鼠,IEPL专线,IPLC专线,VLESS,Clash教程,Shadowrocket,科学上网,机场评测,防跑路指南',
      },
    ],
    ['script', { type: 'application/ld+json' }, jsonLdSite],
    [
      'script',
      {},
      `
      (function () {
        var url = new URL(window.location.href);
        if (!['/', '/en/', '/blog/', '/en/blog/'].includes(url.pathname) || !url.searchParams.has('p')) return;
        var page = Number(url.searchParams.get('p'));
        var base = url.pathname.startsWith('/en/') ? '/en/' : '/';
        url.pathname = Number.isSafeInteger(page) && page > 1 ? base + 'page/' + page + '/' : base;
        url.searchParams.delete('p');
        window.location.replace(url.pathname + url.search + url.hash);
      })();
      `,
    ],
  ],

  bundler: viteBundler({
    vuePluginOptions: {
      script: {
        fs: {
          fileExists: fs.existsSync,
          readFile: (file) => fs.readFileSync(file, 'utf-8'),
          realpath: fs.realpathSync,
        },
      },
    },
  }),

  theme: plumeTheme({
    hostname: 'https://2027fanqiangbk.vip',

    comment: {
      provider: 'Giscus',
      comment: true,
      repo: 'your-name/your-comments-repo',
      repoId: 'R_kgDO_REPLACE_ME',
      category: 'Announcements',
      categoryId: 'DIC_kwDO_REPLACE_ME',
      mapping: 'pathname',
      strict: false,
      reactionsEnabled: true,
      inputPosition: 'top',
    },

    search: { provider: 'local' },

    codeHighlighter: {
      themes: { light: 'vitesse-light', dark: 'vitesse-dark' },
    },

    markdown: {
      abbr: true,
      annotation: true,
      pdf: true,
      caniuse: true,
      plot: true,
      bilibili: true,
      youtube: true,
      codepen: true,
      jsfiddle: true,
      demo: true,
    },
  }),
})
