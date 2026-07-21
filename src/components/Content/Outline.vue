<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import { storeToRefs } from 'pinia'
import { useDocsStore } from '../../stores/docs'
import IconClose from '../icons/IconClose.vue'

const docs = useDocsStore()
const { activeTab } = storeToRefs(docs)

const headings = ref<{ level: number; text: string; id: string }[]>([])

function refresh() {
  headings.value = []
  nextTick(() => {
    const h = Array.from(document.querySelectorAll('.markdown-body h1[id], .markdown-body h2[id], .markdown-body h3[id], .markdown-body h4[id]')) as HTMLElement[]
    headings.value = h.map((el) => ({
      level: Number(el.tagName.substring(1)),
      text: el.textContent || '',
      id: el.dataset.anchor || el.id
    }))
  })
}

watch(activeTab, () => {
  setTimeout(refresh, 300)
}, { immediate: true })

function scrollTo(id: string) {
  const el = document.querySelector(`.markdown-body [data-anchor="${id}"]`) as HTMLElement
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
</script>

<template>
  <div class="outline">
    <div class="header">
      <span class="title">大纲</span>
      <button class="close-btn" @click="docs.toggleOutline" title="关闭">
        <IconClose :size="14" />
      </button>
    </div>
    <div class="list">
      <button
        v-for="(h, i) in headings"
        :key="i"
        class="item"
        :class="`level-${h.level}`"
        @click="scrollTo(h.id)"
      >
        {{ h.text }}
      </button>
      <p v-if="!headings.length" class="empty">无可用大纲</p>
    </div>
  </div>
</template>

<style scoped>
.outline {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 14px;
  border-bottom: 1px solid var(--border);
  font-weight: 600;
  font-size: 13px;
}

.close-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border: none;
  background: transparent;
  color: var(--fg-muted);
  border-radius: var(--radius-sm);
}

.close-btn:hover {
  background: var(--bg-subtle);
  color: var(--fg);
}

.list {
  flex: 1;
  overflow-y: auto;
  padding: 8px 0;
}

.item {
  display: block;
  width: 100%;
  text-align: left;
  padding: 5px 14px;
  border: none;
  background: transparent;
  color: var(--fg-muted);
  font-size: 12px;
  font-family: inherit;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: pointer;
}

.item:hover {
  background: var(--bg-subtle);
  color: var(--accent);
}

.level-1 {
  font-weight: 600;
  color: var(--fg);
}

.level-2 {
  padding-left: 24px;
}

.level-3 {
  padding-left: 34px;
}

.level-4 {
  padding-left: 44px;
  font-size: 11px;
}

.empty {
  padding: 16px 14px;
  color: var(--fg-subtle);
  font-size: 12px;
}
</style>
