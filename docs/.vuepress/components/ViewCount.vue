<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { usePageData } from 'vuepress/client'

const props = withDefaults(
  defineProps<{
    slug?: string
    endpoint?: string
  }>(),
  {
    slug: '',
    endpoint: '/api/stats',
  },
)

const page = usePageData()
const views = ref<number | null>(null)

async function loadAndTrack() {
  const slug = props.slug || page.value.path
  try {
    const res = await fetch(`${props.endpoint}?slug=${encodeURIComponent(slug)}&hit=1`)
    if (res.ok) {
      const data = await res.json()
      if (typeof data.views === 'number') views.value = data.views
    }
  } catch {
    // 本地预览无后端时显示占位符
  }
}

onMounted(loadAndTrack)
watch(() => page.value.path, loadAndTrack)
</script>

<template>
  <span class="view-count">
    <span class="icon" aria-hidden="true">👁</span>
    <span class="count-text">{{ views ?? '...' }}</span>
  </span>
</template>

<style scoped>
.view-count {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--vp-c-text-2);
  font-size: 13px;
}
</style>
