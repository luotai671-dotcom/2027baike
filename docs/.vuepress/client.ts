import { h } from 'vue'
import { defineClientConfig } from 'vuepress/client'
import { Layout } from 'vuepress-theme-plume/client'
import ArticleLike from './components/ArticleLike.vue'
import ViewCount from './components/ViewCount.vue'
import BrandRankings from './components/BrandRankings.vue'
import BrandCompare from './components/BrandCompare.vue'
import BudgetCalculator from './components/BudgetCalculator.vue'
import KeywordMatrix from './components/KeywordMatrix.vue'
import PriceLeaderboard from './components/PriceLeaderboard.vue'
import ClientMatrix from './components/ClientMatrix.vue'
import HtmlSitemap from './components/HtmlSitemap.vue'

export default defineClientConfig({
  enhance({ app }) {
    app.component('ArticleLike', ArticleLike)
    app.component('ViewCount', ViewCount)
    app.component('BrandRankings', BrandRankings)
    app.component('BrandCompare', BrandCompare)
    app.component('BudgetCalculator', BudgetCalculator)
    app.component('KeywordMatrix', KeywordMatrix)
    app.component('PriceLeaderboard', PriceLeaderboard)
    app.component('ClientMatrix', ClientMatrix)
    app.component('HtmlSitemap', HtmlSitemap)
  },
  layouts: {
    Layout: () =>
      h(Layout, null, {
        'doc-meta-after': () =>
          h('div', { class: 'article-engagement-meta' }, [
            h(ViewCount),
            h(ArticleLike),
          ]),
      }),
  },
})
