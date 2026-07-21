<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { storeToRefs } from 'pinia'
import { useDocsStore } from '../stores/docs'
import IconSearch from './icons/IconSearch.vue'
import IconFile from './icons/IconFile.vue'
import IconClose from './icons/IconClose.vue'

const docs = useDocsStore()
const { searchOpen, flatLeaves, recent } = storeToRefs(docs)

const query = ref('')
const selectedIndex = ref(0)
const inputRef = ref<HTMLInputElement | null>(null)

interface ResultItem {
  id: string
  title: string
  breadcrumb: string[]
  isRecent?: boolean
}

const results = computed<ResultItem[]>(() => {
  if (!query.value.trim()) {
    const recentItems = recent.value
      .map((id) => {
        const leaf = flatLeaves.value.find((l) => l.fullPath === id)
        return leaf ? { id: leaf.fullPath, title: leaf.node.title, breadcrumb: leaf.breadcrumb, isRecent: true } : null
      })
      .filter(Boolean) as ResultItem[]
    return recentItems
  }
  const kw = query.value.trim().toLowerCase()
  return flatLeaves.value
    .filter((l) => l.node.title.toLowerCase().includes(kw) || l.fullPath.toLowerCase().includes(kw))
    .map((l) => ({ id: l.fullPath, title: l.node.title, breadcrumb: l.breadcrumb }))
})

watch(searchOpen, (open) => {
  if (open) {
    query.value = ''
    selectedIndex.value = 0
    nextTick(() => inputRef.value?.focus())
  }
})

watch(query, () => {
  selectedIndex.value = 0
})

function close() {
  docs.closeSearch()
}

function choose(item?: ResultItem) {
  const target = item ?? results.value[selectedIndex.value]
  if (!target) return
  docs.openTab(target.id)
  close()
}

function move(delta: number) {
  if (!results.value.length) return
  selectedIndex.value = (selectedIndex.value + delta + results.value.length) % results.value.length
}

function onKey(e: KeyboardEvent) {
  if (!searchOpen.value) return
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    move(1)
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    move(-1)
  } else if (e.key === 'Enter') {
    e.preventDefault()
    choose()
  } else if (e.key === 'Escape') {
    e.preventDefault()
    close()
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
})

function highlight(text: string, kw: string): string {
  if (!kw) return text
  const idx = text.toLowerCase().indexOf(kw.toLowerCase())
  if (idx < 0) return text
  return (
    text.substring(0, idx) +
    '<mark>' +
    text.substring(idx, idx + kw.length) +
    '</mark>' +
    text.substring(idx + kw.length)
  )
}
</script>

<template>
  <Transition name="fade">
    <div v-if="searchOpen" class="overlay" @click.self="close">
      <div class="palette">
        <div class="input-row">
          <IconSearch :size="16" />
          <input
            ref="inputRef"
            v-model="query"
            placeholder="搜索章节..."
            class="input"
          />
          <button class="close-btn" @click="close" title="关闭">
            <IconClose :size="14" />
          </button>
        </div>

        <div class="results">
          <div v-if="!query.trim() && results.length" class="group-title">最近打开</div>
          <div v-else-if="query.trim() && results.length" class="group-title">匹配结果</div>

          <button
            v-for="(item, i) in results"
            :key="item.id"
            class="result-item"
            :class="{ active: i === selectedIndex }"
            @click="choose(item)"
            @mousemove="selectedIndex = i"
          >
            <IconFile :size="14" class="file-icon" />
            <div class="info">
              <div class="title" v-html="highlight(item.title, query)"></div>
              <div class="path">{{ item.breadcrumb.join(' › ') }}</div>
            </div>
          </button>

          <div v-if="!results.length" class="no-result">
            无匹配结果
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  z-index: 1500;
  background: rgba(0, 0, 0, 0.3);
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding-top: 12vh;
}

.palette {
  width: 560px;
  max-width: 92vw;
  max-height: 60vh;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.input-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  border-bottom: 1px solid var(--border);
  color: var(--fg-muted);
}

.input {
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  font-size: 15px;
  color: var(--fg);
  font-family: inherit;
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

.results {
  flex: 1;
  overflow-y: auto;
  padding: 6px 0;
}

.group-title {
  padding: 8px 14px 4px;
  font-size: 11px;
  color: var(--fg-subtle);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.result-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 8px 14px;
  border: none;
  background: transparent;
  text-align: left;
  font-family: inherit;
  cursor: pointer;
}

.result-item.active {
  background: var(--accent-soft);
}

.file-icon {
  color: var(--fg-muted);
  flex-shrink: 0;
}

.result-item.active .file-icon {
  color: var(--accent);
}

.info {
  flex: 1;
  min-width: 0;
}

.title {
  font-size: 14px;
  color: var(--fg);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.result-item.active .title {
  color: var(--accent);
}

.path {
  font-size: 11px;
  color: var(--fg-subtle);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-top: 1px;
}

.no-result {
  padding: 24px;
  text-align: center;
  color: var(--fg-subtle);
  font-size: 13px;
}

:deep(mark) {
  background: transparent;
  color: var(--accent);
  font-weight: 600;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
