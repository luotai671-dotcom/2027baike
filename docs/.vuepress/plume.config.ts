import { defineThemeConfig } from 'vuepress-theme-plume'
import { enNavbar, zhNavbar } from './navbar'

export default defineThemeConfig({
  logo: '/img/logo.svg',
  appearance: true,

  social: [
    { icon: 'telegram', link: 'https://t.me/ace668811' },
    { icon: 'ic:round-email', link: 'mailto:contact@2027fanqiangbk.vip' },
  ],
  navbarSocialInclude: [],

  aside: true,
  outline: [2, 3],

  locales: {
    '/': {
      profile: {
        avatar: '/img/logo.svg',
        name: '2027翻墙百科',
        description: '2027fanqiangbk.vip · 主推闪电鼠 · 23家IEPL/IPLC专线实测与教程库',
        location: '2027fanqiangbk.vip',
      },
      navbar: zhNavbar,
      footer: {
        message:
          '© 2027 2027翻墙百科 (2027fanqiangbk.vip) · TG：<a href="https://t.me/ace668811" target="_blank" rel="noopener noreferrer">@ace668811</a> · <a href="/sitemap/">网站地图</a> · <a href="/editorial-policy/">编辑政策</a> · <a href="/affiliate-disclosure/">推广披露</a> · <a href="/corrections/">更正</a>',
      },
      collections: [
        {
          type: 'post',
          dir: 'blog',
          title: '教程文章',
          linkPrefix: '/blog/',
          tagsLink: '/blog/tags/',
          categoriesLink: '/blog/categories/',
          archivesLink: '/blog/archives/',
          postList: true,
          tags: true,
          archives: true,
          categories: true,
          pagination: 20,
        },
        {
          type: 'post',
          dir: 'article',
          title: '教程百科库',
          linkPrefix: '/article/',
          postList: false,
        },
        {
          type: 'post',
          dir: 'scamvpn',
          title: '风险情报库',
          linkPrefix: '/scamvpn/',
          postList: false,
        },
      ],
    },
    '/en/': {
      profile: {
        avatar: '/img/logo.svg',
        name: '2027 Proxy Wiki',
        description: '2027fanqiangbk.vip · IEPL/IPLC Reviews & Guides',
      },
      navbar: enNavbar,
      footer: {
        message:
          '© 2027 2027 Proxy Wiki (2027fanqiangbk.vip) · <a href="/en/editorial-policy/">Editorial Policy</a> · <a href="/en/affiliate-disclosure/">Disclosure</a> · 📧 contact@2027fanqiangbk.vip',
      },
      collections: [
        {
          type: 'post',
          dir: 'blog',
          title: 'Blog',
          linkPrefix: '/blog/',
          tagsLink: '/blog/tags/',
          categoriesLink: '/blog/categories/',
          archivesLink: '/blog/archives/',
          postList: true,
          tags: true,
          archives: true,
          categories: true,
          pagination: 20,
        },
        {
          type: 'post',
          dir: 'article',
          title: 'Articles',
          linkPrefix: '/article/',
          postList: false,
        },
      ],
    },
  },
})
