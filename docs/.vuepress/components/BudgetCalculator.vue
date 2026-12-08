<script setup lang="ts">
import { computed, ref } from 'vue'
import services from '../../../src/data/services.json'
import affiliate from '../../../src/data/affiliate.json'

interface ServiceItem {
  rank: number
  id: string
  name: string
  url: string
  coupon: string
  price: string
  priceNum: number
  line: string
  scenarios: string[]
}

const list = services as ServiceItem[]
const budget = ref(15)
const need = ref('AI工具')

const recommendations = computed(() => {
  return list
    .filter((item) => item.priceNum <= budget.value)
    .map((item) => {
      let score = 100 - item.rank
      if (item.scenarios.includes(need.value)) score += 30
      if (item.rank === 1) score += 15
      return { ...item, score }
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
})
</script>

<template>
  <div id="calculator" class="calc-box">
    <div class="calc-controls">
      <label>
        <span>每月预算上限：</span>
        <select v-model.number="budget">
          <option :value="8">8元/月以内（极致性价比）</option>
          <option :value="15">15元/月以内（主力均衡）</option>
          <option :value="20">20元/月以内（IPLC/IEPL 优选）</option>
          <option :value="30">30元/月以内（大流量/高规格）</option>
        </select>
      </label>
      <label>
        <span>核心使用场景：</span>
        <select v-model="need">
          <option value="AI工具">AI 工具（ChatGPT / Claude / Gemini）</option>
          <option value="流媒体4K">流媒体 4K（Netflix / YouTube）</option>
          <option value="低预算入门">低预算入门 / 备用</option>
          <option value="远程办公">远程办公 / 跨国研发</option>
        </select>
      </label>
    </div>

    <div class="calc-results">
      <div v-for="item in recommendations" :key="item.id" class="calc-card">
        <div>
          <strong>#{{ item.rank }} {{ item.name }}</strong>
          <span class="meta"> · {{ item.price }} · {{ item.line }}</span>
          <span v-if="item.coupon" class="meta"> · 优惠码 <code>{{ item.coupon }}</code></span>
        </div>
        <a :href="item.url" :target="affiliate.target" :rel="affiliate.rel">立即前往 →</a>
      </div>
      <div class="meta">{{ affiliate.disclosureText }}</div>
    </div>
  </div>
</template>

<style scoped>
.calc-box {
  padding: 16px 18px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
  margin: 16px 0 28px;
}
.calc-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 14px;
}
.calc-controls label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}
.calc-controls select {
  padding: 6px 10px;
  border-radius: 6px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
}
.calc-results {
  display: grid;
  gap: 10px;
}
.calc-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  border-radius: 8px;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  flex-wrap: wrap;
}
.meta {
  font-size: 13px;
  color: var(--vp-c-text-2);
}
</style>
