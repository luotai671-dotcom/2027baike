<script setup lang="ts">
import keywords from '../../../src/data/keywords.json'
</script>

<template>
  <div class="matrix-wrap">
    <table>
      <thead>
        <tr>
          <th>关键词维度</th>
          <th>搜索意图</th>
          <th>核心关键词集群</th>
          <th>归属页面</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in keywords" :key="row.dimension">
          <td><strong>{{ row.dimension }}</strong></td>
          <td>{{ row.intent }}</td>
          <td>{{ row.keywords }}</td>
          <td><a :href="row.target">{{ row.target }}</a></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.matrix-wrap {
  overflow-x: auto;
  margin: 16px 0;
}
</style>
