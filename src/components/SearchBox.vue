<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { storeToRefs } from 'pinia'
import { gsap } from 'gsap'
import { useDocsStore } from '../stores/docs'
import IconSearch from './icons/IconSearch.vue'
import IconFile from './icons/IconFile.vue'
import IconClose from './icons/IconClose.vue'
import KbdHint from './KbdHint.vue'

const props = withDefaults(defineProps<{ variant?: 'desktop' | 'mobile' }>(), {
  variant: 'desktop'
})

const docs = useDocsStore()
const { searchOpen, flatLeaves, recent, activeTab } = storeToRefs(docs)

const query = ref('')
const selectedIndex = ref(0)
const inputRef = ref<HTMLInputElement | null>(null)
const rootRef = ref<HTMLElement | null>(null)
const boxRef = ref<HTMLElement | null>(null)
const resultsRef = ref<HTMLElement | null>(null)
const closeBtnRef = ref<HTMLElement | null>(null)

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

const placeholder = computed(() =>
  props.variant === 'mobile' && !searchOpen.value && activeTab.value ? activeTab.value.title : '搜索章节...'
)

function open() {
  if (searchOpen.value) return
  docs.openSearch()
}

function close() {
  if (!searchOpen.value) return
  playClose()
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
  document.removeEventListener('mousedown', onDocMouseDown)
  openTl?.kill()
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

// ── GSAP animation: single parallel process ──────────────────────────
// The wrap (centered flex item) widens symmetrically. The results live in
// normal flow inside the same bordered box, so width is always aligned and
// there is no divider. The box is top-anchored (via .center in TopBar), so it
// grows only downward — no upward overflow. Width + height + close button
// all run in parallel from t=0.
let openTl: gsap.core.Timeline | null = null
let collapsedWidth = 0
const DURATION = 0.32

function playOpen() {
  const wrap = rootRef.value
  const res = resultsRef.value
  const cb = closeBtnRef.value
  if (!wrap) return
  document.addEventListener('mousedown', onDocMouseDown)

  collapsedWidth = wrap.getBoundingClientRect().width
  query.value = ''
  selectedIndex.value = 0

  openTl?.kill()
  const tl = gsap.timeline({
    onComplete: () => {
      inputRef.value?.focus()
    }
  })
  openTl = tl

  if (props.variant === 'desktop') {
    const center = wrap.closest('.center') as HTMLElement | null
    if (center) {
      const expandedW = center.getBoundingClientRect().width
      if (expandedW > collapsedWidth + 1) {
        tl.fromTo(
          wrap,
          { width: collapsedWidth },
          { width: expandedW, duration: DURATION, ease: 'power3.inOut' },
          0
        )
      }
    }
  }

  if (res) {
    gsap.set(res, { height: 0, opacity: 0 })
    tl.to(
      res,
      { height: 'auto', opacity: 1, duration: DURATION, ease: 'power3.inOut' },
      0
    )
  }

  if (cb) {
    tl.fromTo(
      cb,
      { width: 0, opacity: 0, marginRight: 0 },
      { width: 24, opacity: 1, marginRight: 6, duration: DURATION, ease: 'power3.inOut' },
      0
    )
  }
}

function playClose() {
  const tl = openTl
  inputRef.value?.blur()
  if (!tl) {
    finalizeClose()
    return
  }
  tl.eventCallback('onReverseComplete', () => finalizeClose())
  tl.reverse()
}

function finalizeClose() {
  query.value = ''
  selectedIndex.value = 0
  docs.closeSearch()
  document.removeEventListener('mousedown', onDocMouseDown)
  const els = [rootRef.value, resultsRef.value, closeBtnRef.value].filter(Boolean) as HTMLElement[]
  if (els.length) gsap.set(els, { clearProps: 'all' })
}

watch(searchOpen, (open) => {
  if (open) {
    nextTick(() => playOpen())
  }
})

watch(query, () => {
  selectedIndex.value = 0
})

function onDocMouseDown(e: MouseEvent) {
  const root = rootRef.value
  if (!root) return
  if (!root.contains(e.target as Node)) {
    close()
  }
}

function onBoxClick() {
  if (!searchOpen.value) open()
}
</script>

<template>
  <div ref="rootRef" class="search-box-wrap" :class="variant">
    <div ref="boxRef" class="search-box" :class="{ expanded: searchOpen }" @click="onBoxClick">
      <div class="input-row">
        <IconSearch :size="15" class="search-icon" />
        <input
          ref="inputRef"
          v-model="query"
          :placeholder="placeholder"
          :readonly="!searchOpen"
          class="input"
        />
        <KbdHint mac="⌘K" win="Ctrl+K" class="kbd-hint" />
        <button
          ref="closeBtnRef"
          class="close-btn"
          title="关闭"
          @click.stop="close"
        >
          <IconClose :size="14" />
        </button>
      </div>

      <div ref="resultsRef" class="results-wrap">
        <div class="results-inner">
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
  </div>
</template>

<style scoped>
.search-box-wrap {
  position: relative;
}

.search-box-wrap.desktop {
  width: 380px;
  max-width: 100%;
  flex-shrink: 0;
  will-change: width;
}

.search-box {
  position: relative;
  width: 100%;
  background: var(--bg-subtle);
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  transition: border-color var(--transition), background var(--transition);
  z-index: 10;
}

.search-box:hover {
  background: var(--bg-inset);
}

.search-box.expanded {
  background: var(--bg);
  border-color: var(--border-strong);
  border-bottom-color: transparent;
  border-radius: var(--radius-md) var(--radius-md) 0 0;
}

.input-row {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 12px;
  height: 30px;
  color: var(--fg-muted);
}

.search-icon {
  flex-shrink: 0;
  color: var(--fg-muted);
}

.input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  font-size: 13px;
  color: var(--fg);
  font-family: inherit;
  cursor: pointer;
}

.search-box.expanded .input {
  cursor: text;
}

.kbd-hint {
  flex-shrink: 0;
}

.close-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 0;
  height: 22px;
  border: none;
  background: transparent;
  color: var(--fg-muted);
  border-radius: var(--radius-sm);
  opacity: 0;
  overflow: hidden;
  cursor: pointer;
  padding: 0;
}

.close-btn:hover {
  background: var(--bg-subtle);
  color: var(--fg);
}

.results-wrap {
  position: absolute;
  top: 100%;
  left: -1px;
  right: -1px;
  height: 0;
  opacity: 0;
  overflow: hidden;
  background: var(--bg);
  border: 1px solid var(--border-strong);
  border-top: none;
  border-radius: 0 0 var(--radius-md) var(--radius-md);
  pointer-events: none;
}

.search-box.expanded .results-wrap {
  pointer-events: auto;
}

.results-inner {
  max-height: 50vh;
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

.search-box-wrap.mobile {
  width: 100%;
  flex: 1;
}

.search-box-wrap.mobile .kbd-hint {
  display: none;
}
</style>
