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
  line: string
  protocol: string
  scenarios: string[]
}

const list = services as ServiceItem[]
const selectedIds = ref<string[]>(['shandianshu', 'dalaoyun', 'yunjiexian'])

const selectedItems = computed(() =>
  list.filter((item) => selectedIds.value.includes(item.id)),
)

function toggleId(id: string) {
  if (selectedIds.value.includes(id)) {
    if (selectedIds.value.length <= 2) return
    selectedIds.value = selectedIds.value.filter((x) => x !== id)
  } else {
    if (selectedIds.value.length >= 4) return
    selectedIds.value = [...selectedIds.value, id]
  }
}
</script>

<template>
  <div class="brand-compare">
    <p class="compare-tip">选择 2–4 个品牌进行横向参数对比（当前已选 {{ selectedIds.length }} 个）：</p>
    <div class="picker">
      <button
        v-for="item in list"
        :key="item.id"
        type="button"
        class="pick-chip"
        :class="{ active: selectedIds.includes(item.id) }"
        @click="toggleId(item.id)"
      >
        #{{ item.rank }} {{ item.name }}
      </button>
    </div>

    <div class="table-wrap">
      <table class="compare-table">
        <thead>
          <tr>
            <th>对比维度</th>
            <th v-for="item in selectedItems" :key="item.id">
              #{{ item.rank }} {{ item.name }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>起步价格</td>
            <td v-for="item in selectedItems" :key="item.id"><strong>{{ item.price }}</strong></td>
          </tr>
          <tr>
            <td>专线架构</td>
            <td v-for="item in selectedItems" :key="item.id">{{ item.line }}</td>
          </tr>
          <tr>
            <td>传输协议</td>
            <td v-for="item in selectedItems" :key="item.id">{{ item.protocol }}</td>
          </tr>
          <tr>
            <td>专属优惠码</td>
            <td v-for="item in selectedItems" :key="item.id">
              <code v-if="item.coupon">{{ item.coupon }}</code>
              <span v-else>—</span>
            </td>
          </tr>
          <tr>
            <td>适用场景</td>
            <td v-for="item in selectedItems" :key="item.id">{{ item.scenarios.join(' / ') }}</td>
          </tr>
          <tr>
            <td>直达入口</td>
            <td v-for="item in selectedItems" :key="item.id">
              <a :href="item.url" :target="affiliate.target" :rel="affiliate.rel">官网注册 →</a>
            </td>
          </tr>
        </tbody>
      </table>
      <p class="compare-tip">{{ affiliate.disclosureText }}</p>
    </div>
  </div>
</template>

<style scoped>
.brand-compare {
  margin: 16px 0 28px;
}
.compare-tip {
  font-size: 14px;
  color: var(--vp-c-text-2);
  margin-bottom: 8px;
}
.picker {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 14px;
}
.pick-chip {
  padding: 4px 10px;
  font-size: 12px;
  border-radius: 999px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  cursor: pointer;
}
.pick-chip.active {
  background: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
  color: #fff;
}
.table-wrap {
  overflow-x: auto;
}
.compare-table {
  width: 100%;
  border-collapse: collapse;
}
</style>
