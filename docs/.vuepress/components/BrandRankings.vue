<script setup lang="ts">
import { computed, ref } from 'vue'
import services from '../../../src/data/services.json'
import affiliate from '../../../src/data/affiliate.json'

interface ServiceItem {
  rank: number
  id: string
  name: string
  featured: boolean
  badge: string
  url: string
  coupon: string
  price: string
  priceNum: number
  line: string
  protocol: string
  tags: string[]
  scenarios: string[]
  summary: string
}

const list = services as ServiceItem[]

const keyword = ref('')
const lineFilter = ref('all')
const maxPrice = ref<number>(0)
const scenarioFilter = ref('all')
const copiedId = ref('')

const filtered = computed(() => {
  return list.filter((item) => {
    if (lineFilter.value === 'iepl' && !item.line.includes('IEPL')) return false
    if (lineFilter.value === 'iplc' && !item.line.includes('IPLC')) return false
    if (maxPrice.value > 0 && item.priceNum > maxPrice.value) return false
    if (scenarioFilter.value !== 'all' && !item.scenarios.includes(scenarioFilter.value)) return false
    if (keyword.value.trim()) {
      const q = keyword.value.trim().toLowerCase()
      const hit =
        item.name.toLowerCase().includes(q) ||
        item.line.toLowerCase().includes(q) ||
        item.coupon.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q)
      if (!hit) return false
    }
    return true
  })
})

function reviewHref(item: ServiceItem) {
  if (item.id === 'shandianshu') return '/blog/shandianshu-review/'
  if (item.id === 'dalaoyun') return '/blog/dalaoyun-review/'
  return `/blog/${item.id}/`
}

async function copyCoupon(id: string, coupon: string) {
  if (!coupon) return
  try {
    await navigator.clipboard.writeText(coupon)
    copiedId.value = id
    setTimeout(() => {
      if (copiedId.value === id) copiedId.value = ''
    }, 1800)
  } catch {
    copiedId.value = id
  }
}
</script>

<template>
  <div class="brand-rankings">
    <div class="filter-bar">
      <input
        v-model="keyword"
        type="search"
        class="filter-input"
        placeholder="搜索品牌、专线或优惠码（如：闪电鼠 / sd88 / IEPL）"
      />
      <select v-model="lineFilter" class="filter-select" aria-label="线路筛选">
        <option value="all">全部专线 ({{ list.length }})</option>
        <option value="iepl">IEPL 专线</option>
        <option value="iplc">IPLC 专线</option>
      </select>
      <select v-model.number="maxPrice" class="filter-select" aria-label="预算筛选">
        <option :value="0">全部预算</option>
        <option :value="10">10元/月以内</option>
        <option :value="15">15元/月以内</option>
        <option :value="20">20元/月以内</option>
      </select>
      <select v-model="scenarioFilter" class="filter-select" aria-label="场景筛选">
        <option value="all">全部场景</option>
        <option value="AI工具">AI工具 (ChatGPT/Claude)</option>
        <option value="流媒体4K">流媒体4K</option>
        <option value="低预算入门">低预算入门</option>
        <option value="远程办公">远程办公</option>
      </select>
    </div>

    <div class="rank-summary">
      当前展示 <strong>{{ filtered.length }}</strong> / {{ list.length }} 家收录品牌。
      <span class="disclosure-note">{{ affiliate.disclosureText }} {{ affiliate.disclaimerText }}</span>
    </div>

    <div class="cards-grid">
      <article
        v-for="item in filtered"
        :key="item.id"
        class="brand-card"
        :class="{ featured: item.featured, 'top-six': item.rank <= 6 }"
      >
        <div class="card-head">
          <div class="rank-wrap">
            <span class="rank-num">#{{ item.rank }}</span>
            <h3 class="brand-name">{{ item.name }}</h3>
            <span class="badge" :class="{ primary: item.featured }">{{ item.badge }}</span>
          </div>
          <div class="price-pill">{{ item.price }} 起</div>
        </div>

        <p class="brand-desc">{{ item.summary }}</p>

        <div class="specs-row">
          <span class="spec-chip">线路：{{ item.line }}</span>
          <span class="spec-chip">协议：{{ item.protocol }}</span>
          <span v-for="sc in item.scenarios" :key="sc" class="spec-chip muted">{{ sc }}</span>
        </div>

        <div class="card-actions">
          <button
            v-if="item.coupon"
            type="button"
            class="coupon-btn"
            @click="copyCoupon(item.id, item.coupon)"
          >
            优惠码：<code>{{ item.coupon }}</code>
            <span>{{ copiedId === item.id ? '已复制' : '点击复制' }}</span>
          </button>
          <span v-else class="no-coupon">无需优惠码，直购即可</span>

          <div class="cta-group">
            <a class="detail-link" :href="reviewHref(item)">深度档案</a>
            <a
              class="cta-link"
              :href="item.url"
              :target="affiliate.target"
              :rel="affiliate.rel"
            >
              前往 {{ item.name }} 官网 →
            </a>
          </div>
        </div>
        <div class="affiliate-line">{{ affiliate.disclosureText }}</div>
      </article>
    </div>
  </div>
</template>

<style scoped>
.brand-rankings {
  margin: 16px 0 28px;
}
.filter-bar {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr;
  gap: 10px;
  margin-bottom: 12px;
}
@media (max-width: 768px) {
  .filter-bar {
    grid-template-columns: 1fr;
  }
}
.filter-input,
.filter-select {
  padding: 8px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-size: 14px;
}
.rank-summary {
  margin-bottom: 14px;
  font-size: 13px;
  color: var(--vp-c-text-2);
}
.cards-grid {
  display: grid;
  gap: 14px;
}
.brand-card {
  padding: 16px 18px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
  transition: border-color 0.2s ease, transform 0.2s ease;
}
.brand-card.featured {
  border-color: var(--vp-c-brand-1);
  box-shadow: 0 4px 16px rgba(14, 165, 233, 0.12);
}
.card-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.rank-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.rank-num {
  font-weight: 700;
  color: var(--vp-c-brand-1);
  font-size: 16px;
}
.brand-name {
  margin: 0;
  font-size: 18px;
}
.badge {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-2);
}
.badge.primary {
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  font-weight: 600;
}
.price-pill {
  font-weight: 700;
  color: var(--vp-c-brand-1);
  font-size: 15px;
}
.brand-desc {
  margin: 10px 0;
  font-size: 14px;
  color: var(--vp-c-text-2);
  line-height: 1.6;
}
.specs-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 12px;
}
.spec-chip {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 6px;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
}
.spec-chip.muted {
  color: var(--vp-c-text-2);
}
.card-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  padding-top: 10px;
  border-top: 1px dashed var(--vp-c-divider);
}
.coupon-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 6px;
  border: 1px dashed var(--vp-c-brand-1);
  background: transparent;
  color: var(--vp-c-text-1);
  font-size: 13px;
  cursor: pointer;
}
.no-coupon {
  font-size: 13px;
  color: var(--vp-c-text-3);
}
.affiliate-line {
  margin-top: 6px;
  font-size: 12px;
  color: var(--vp-c-text-3);
  text-align: right;
}
.disclosure-note {
  margin-left: 6px;
  color: var(--vp-c-text-3);
}
.cta-group {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.detail-link {
  padding: 5px 12px;
  border-radius: 8px;
  border: 1px solid var(--vp-c-divider);
  font-size: 13px;
  color: var(--vp-c-text-1) !important;
  text-decoration: none !important;
}
.detail-link:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1) !important;
}
.cta-link {
  display: inline-flex;
  align-items: center;
  padding: 6px 14px;
  border-radius: 8px;
  background: var(--vp-c-brand-1);
  color: #ffffff !important;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none !important;
}
.cta-link:hover {
  opacity: 0.9;
}
</style>
