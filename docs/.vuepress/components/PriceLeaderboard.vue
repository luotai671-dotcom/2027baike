<script setup lang="ts">
import { computed, ref } from 'vue'
import services from '../../../src/data/services.json'
import affiliate from '../../../src/data/affiliate.json'

interface ServiceItem {
  rank: number
  id: string
  name: string
  featured: boolean
  url: string
  coupon: string
  price: string
  priceNum: number
  line: string
  protocol: string
}

const list = services as ServiceItem[]
const lineOnly = ref('all')

const sortedByPrice = computed(() => {
  return [...list]
    .filter((item) => {
      if (lineOnly.value === 'iepl') return item.line.includes('IEPL')
      if (lineOnly.value === 'iplc') return item.line.includes('IPLC')
      return true
    })
    .sort((a, b) => a.priceNum - b.priceNum || a.rank - b.rank)
})

function reviewHref(item: ServiceItem) {
  if (item.id === 'shandianshu') return '/blog/shandianshu-review/'
  if (item.id === 'dalaoyun') return '/blog/dalaoyun-review/'
  return `/blog/${item.id}/`
}
</script>

<template>
  <div class="price-board">
    <div class="board-bar">
      <span>按起步月付价格从低到高排序（同价位按综合排名优先）：</span>
      <select v-model="lineOnly" aria-label="按专线过滤">
        <option value="all">全部专线 ({{ list.length }} 家)</option>
        <option value="iepl">仅看 IEPL 专线</option>
        <option value="iplc">仅看 IPLC 专线</option>
      </select>
    </div>
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>价格梯队</th>
            <th>品牌名称</th>
            <th>综合排名</th>
            <th>起步月付</th>
            <th>专线架构</th>
            <th>协议</th>
            <th>优惠码</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, idx) in sortedByPrice" :key="item.id">
            <td>#{{ idx + 1 }}</td>
            <td>
              <a :href="reviewHref(item)"><strong>{{ item.name }}</strong></a>
              <span v-if="item.featured" class="tag-main">主推</span>
            </td>
            <td>Rank {{ item.rank }}</td>
            <td><strong>{{ item.price }}</strong></td>
            <td>{{ item.line }}</td>
            <td>{{ item.protocol }}</td>
            <td>
              <code v-if="item.coupon">{{ item.coupon }}</code>
              <span v-else>—</span>
            </td>
            <td>
              <a :href="item.url" :target="affiliate.target" :rel="affiliate.rel">官网 →</a>
            </td>
          </tr>
        </tbody>
      </table>
      <p class="board-note">{{ affiliate.disclosureText }}</p>
    </div>
  </div>
</template>

<style scoped>
.price-board {
  margin: 16px 0 28px;
}
.board-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 12px;
  font-size: 14px;
}
.board-bar select {
  padding: 6px 10px;
  border-radius: 6px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
}
.table-wrap {
  overflow-x: auto;
}
.board-note {
  margin-top: 8px;
  font-size: 12px;
  color: var(--vp-c-text-3);
}
.tag-main {
  display: inline-block;
  margin-left: 6px;
  padding: 1px 6px;
  font-size: 11px;
  border-radius: 999px;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
}
</style>
