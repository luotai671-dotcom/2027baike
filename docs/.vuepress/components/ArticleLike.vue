<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { usePageData } from 'vuepress/client'

const props = withDefaults(
  defineProps<{
    slug?: string
    compact?: boolean
    endpoint?: string
  }>(),
  {
    slug: '',
    compact: false,
    endpoint: '/api/stats',
  },
)

const page = usePageData()
const targetSlug = () => props.slug || page.value.path
const count = ref<number | null>(null)
const liked = ref(false)
const loading = ref(false)

function storageKey() {
  return `site:liked:${targetSlug()}`
}

onMounted(async () => {
  liked.value = localStorage.getItem(storageKey()) === '1'
  try {
    const res = await fetch(`${props.endpoint}?slug=${encodeURIComponent(targetSlug())}`)
    if (res.ok) {
      const data = await res.json()
      if (typeof data.likes === 'number') count.value = data.likes
    }
  } catch {
    // 本地预览无后端时静默降级
  }
})

async function toggleLike() {
  if (loading.value) return
  loading.value = true
  const nextLiked = !liked.value
  liked.value = nextLiked
  localStorage.setItem(storageKey(), nextLiked ? '1' : '0')
  count.value = Math.max(0, (count.value ?? 0) + (nextLiked ? 1 : -1))

  try {
    await fetch(props.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'like',
        slug: targetSlug(),
        delta: nextLiked ? 1 : -1,
      }),
    })
  } catch {
    // 静默降级
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <span class="article-like" :class="{ compact, liked, loading }">
    <button
      type="button"
      class="like-button"
      :aria-pressed="liked"
      :title="liked ? '取消点赞' : '喜欢这篇文章'"
      @click.stop="toggleLike"
    >
      <svg class="like-icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
        <path
          d="M12 21s-7.25-4.35-9.45-8.32C.75 9.44 2.08 5.5 5.7 4.61c2.14-.53 4.18.31 5.3 1.89 1.12-1.58 3.16-2.42 5.3-1.89 3.62.89 4.95 4.83 3.15 8.07C17.25 16.65 12 21 12 21Z"
        />
      </svg>
      <span class="like-count">{{ count ?? '—' }}</span>
    </button>
  </span>
</template>

<style scoped>
.article-like {
  display: inline-flex;
  align-items: center;
}
.like-button {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  background: transparent;
  color: var(--vp-c-text-2);
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}
.like-button:hover,
.article-like.liked .like-button {
  color: #e25555;
  border-color: #e25555;
}
.like-icon {
  fill: currentColor;
}
</style>
