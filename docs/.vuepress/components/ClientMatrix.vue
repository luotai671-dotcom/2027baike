<script setup lang="ts">
import { computed, ref } from 'vue'
import clientsData from '../../../src/data/clients.json'

interface ClientItem {
  name: string
  slug: string
  platforms: string[]
  core: string
  protocols: string[]
  openSource: boolean
  tunSupport: boolean
  recommend: string
}

const clients = clientsData as ClientItem[]
const platform = ref('all')
const protocol = ref('VLESS')

const filtered = computed(() => {
  return clients.filter((c) => {
    if (platform.value !== 'all' && !c.platforms.includes(platform.value)) return false
    if (protocol.value !== 'all' && !c.protocols.includes(protocol.value)) return false
    return true
  })
})
</script>

<template>
  <div class="client-matrix">
    <div class="controls">
      <label>
        操作系统：
        <select v-model="platform">
          <option value="all">全部平台</option>
          <option value="Windows">Windows</option>
          <option value="macOS">macOS</option>
          <option value="Linux">Linux</option>
          <option value="Android">Android</option>
          <option value="iOS">iOS</option>
          <option value="OpenWrt 软路由">OpenWrt 软路由</option>
        </select>
      </label>
      <label>
        支持协议：
        <select v-model="protocol">
          <option value="VLESS">VLESS（全站推荐）</option>
          <option value="Trojan">Trojan</option>
          <option value="Shadowsocks">Shadowsocks</option>
          <option value="Hysteria 2">Hysteria 2</option>
          <option value="all">全部协议</option>
        </select>
      </label>
    </div>

    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>客户端名称</th>
            <th>支持平台</th>
            <th>底层内核</th>
            <th>开源</th>
            <th>TUN 模式</th>
            <th>选型建议</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in filtered" :key="c.slug">
            <td><a :href="`/clients/${c.slug}/`"><strong>{{ c.name }}</strong></a></td>
            <td>{{ c.platforms.join(' / ') }}</td>
            <td>{{ c.core }}</td>
            <td>{{ c.openSource ? '开源' : '闭源' }}</td>
            <td>{{ c.tunSupport ? '支持' : '不支持' }}</td>
            <td>{{ c.recommend }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.client-matrix {
  margin: 16px 0 28px;
}
.controls {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 12px;
  font-size: 14px;
}
.controls select {
  padding: 6px 10px;
  border-radius: 6px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
}
.table-wrap {
  overflow-x: auto;
}
</style>
