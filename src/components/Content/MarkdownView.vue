<script setup lang="ts">
import { ref, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import MarkdownIt from 'markdown-it'
import { storeToRefs } from 'pinia'
import { useDocsStore } from '../../stores/docs'
import { fetchMarkdown } from '../../utils/fetchDoc'
import IconCopy from '../icons/IconCopy.vue'
import IconCheck from '../icons/IconCheck.vue'

const docs = useDocsStore()
const { activeTab } = storeToRefs(docs)

const containerRef = ref<HTMLElement | null>(null)
const html = ref('')
const loading = ref(false)
const error = ref('')
const headings = ref<{ level: number; text: string; id: string }[]>([])

const md = new MarkdownIt({
  html: true,
  linkify: true,
  breaks: false,
  typographer: false
})

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-')
}

md.renderer.rules.heading_open = function (tokens, idx) {
  const token = tokens[idx]
  const level = token.markup.length
  const next = tokens[idx + 1]
  const text = next?.content ?? ''
  const id = slugify(text)
  headings.value.push({ level, text, id })
  return `<h${level} id="${id}" data-anchor="${id}">`
}

md.renderer.rules.heading_close = function (tokens, idx) {
  const level = tokens[idx].markup.length
  return `</h${level}>`
}

async function loadContent() {
  if (!activeTab.value) {
    html.value = ''
    headings.value = []
    return
  }
  loading.value = true
  error.value = ''
  try {
    const text = await fetchMarkdown(activeTab.value.path)
    headings.value = []
    html.value = md.render(text)
    activeTab.value.lastLoadedAt = Date.now()
    activeTab.value.error = undefined
    await nextTick()
    enhanceCodeBlocks()
  } catch (e: any) {
    error.value = e.message || '加载失败'
    activeTab.value.error = error.value
  } finally {
    loading.value = false
    activeTab.value.loading = false
  }
}

function enhanceCodeBlocks() {
  if (!containerRef.value) return
  const blocks = containerRef.value.querySelectorAll('pre > code')
  blocks.forEach((code) => {
    const pre = code.parentElement as HTMLElement
    if (pre.querySelector('.code-copy-btn')) return
    pre.style.position = 'relative'
    const btn = document.createElement('button')
    btn.className = 'code-copy-btn'
    btn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>'
    btn.addEventListener('click', () => {
      const text = (code as HTMLElement).innerText
      navigator.clipboard?.writeText(text)
      btn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>'
      btn.classList.add('copied')
      setTimeout(() => {
        btn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>'
        btn.classList.remove('copied')
      }, 1500)
    })
    pre.appendChild(btn)
  })
}

watch(activeTab, () => {
  loadContent()
})

onMounted(() => {
  loadContent()
})
</script>

<template>
  <div class="md-view" ref="containerRef">
    <div v-if="loading" class="skeleton">
      <div class="line" v-for="i in 8" :key="i" :style="{ width: 60 + Math.random() * 40 + '%' }"></div>
    </div>
    <div v-else-if="error" class="error-box">
      <p>加载失败：{{ error }}</p>
      <button @click="loadContent">重试</button>
    </div>
    <div v-else-if="!activeTab" class="empty">
      <img src="/python-logo.svg" alt="" class="empty-icon" />
      <p class="empty-title">Python 手册</p>
      <p class="empty-desc">从左侧选择一个章节开始阅读</p>
    </div>
    <article v-else class="markdown-body" v-html="html"></article>
  </div>
</template>

<style scoped>
.md-view {
  padding: 24px 32px 80px;
  max-width: 920px;
  margin: 0 auto;
}

.skeleton .line {
  height: 16px;
  background: linear-gradient(90deg, var(--bg-subtle) 0%, var(--bg-inset) 50%, var(--bg-subtle) 100%);
  background-size: 200% 100%;
  border-radius: var(--radius-sm);
  margin: 12px 0;
  animation: shimmer 1.4s infinite;
}

@keyframes shimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

.error-box {
  text-align: center;
  padding: 40px;
  color: var(--danger);
}

.error-box button {
  margin-top: 16px;
  padding: 6px 16px;
  border: 1px solid var(--border);
  background: var(--bg-subtle);
  color: var(--fg);
  border-radius: var(--radius-md);
}

.empty {
  text-align: center;
  padding: 120px 20px;
  color: var(--fg-muted);
}

.empty-icon {
  width: 64px;
  height: 64px;
  margin: 0 auto 16px;
  display: block;
}

.empty-title {
  font-size: 22px;
  font-weight: 600;
  color: var(--fg);
  margin: 8px 0;
}

.empty-desc {
  font-size: 14px;
}
</style>

<style>
/* Global markdown styles (not scoped, applied to v-html content) */
.markdown-body {
  color: var(--fg);
  font-size: 15px;
  line-height: 1.75;
}

.markdown-body h1,
.markdown-body h2,
.markdown-body h3,
.markdown-body h4,
.markdown-body h5,
.markdown-body h6 {
  margin-top: 1.8em;
  margin-bottom: 0.6em;
  font-weight: 600;
  color: var(--fg);
  position: relative;
}

.markdown-body h1 {
  font-size: 1.8em;
  padding-bottom: 0.3em;
  border-bottom: 1px solid var(--border);
}

.markdown-body h2 {
  font-size: 1.5em;
  padding-bottom: 0.3em;
  border-bottom: 1px solid var(--border);
}

.markdown-body h3 {
  font-size: 1.25em;
}

.markdown-body h4 {
  font-size: 1.05em;
}

.markdown-body h1[id],
.markdown-body h2[id],
.markdown-body h3[id],
.markdown-body h4[id] {
  cursor: pointer;
}

.markdown-body h1[id]:hover::before,
.markdown-body h2[id]:hover::before,
.markdown-body h3[id]:hover::before,
.markdown-body h4[id]:hover::before {
  content: '#';
  position: absolute;
  left: -1em;
  color: var(--accent);
  opacity: 0.7;
}

.markdown-body p {
  margin: 0.8em 0;
}

.markdown-body a {
  color: var(--accent);
  text-decoration: none;
}

.markdown-body a:hover {
  text-decoration: underline;
}

.markdown-body ul,
.markdown-body ol {
  padding-left: 1.6em;
  margin: 0.8em 0;
}

.markdown-body li {
  margin: 0.3em 0;
}

.markdown-body blockquote {
  margin: 1em 0;
  padding: 0.4em 1em;
  border-left: 3px solid var(--accent);
  background: var(--bg-subtle);
  color: var(--fg-muted);
  border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
}

.markdown-body code {
  font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
  font-size: 0.875em;
  padding: 2px 5px;
  background: var(--bg-inset);
  border-radius: var(--radius-sm);
  color: var(--accent);
}

.markdown-body pre {
  background: var(--bg-inset);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 14px 16px;
  overflow-x: auto;
  margin: 1em 0;
  position: relative;
}

.markdown-body pre code {
  background: transparent;
  padding: 0;
  color: var(--fg);
  font-size: 0.875em;
}

.markdown-body table {
  border-collapse: collapse;
  width: 100%;
  margin: 1em 0;
  font-size: 14px;
}

.markdown-body th,
.markdown-body td {
  border: 1px solid var(--border);
  padding: 8px 12px;
  text-align: left;
}

.markdown-body th {
  background: var(--bg-subtle);
  font-weight: 600;
}

.markdown-body tr:nth-child(even) td {
  background: var(--bg-subtle);
}

.markdown-body hr {
  border: none;
  border-top: 1px solid var(--border);
  margin: 2em 0;
}

.markdown-body img {
  max-width: 100%;
  border-radius: var(--radius-md);
}

/* Copy button on code blocks */
.markdown-body .code-copy-btn {
  position: absolute;
  top: 8px;
  right: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  padding: 0;
  border: 1px solid var(--border);
  background: var(--bg);
  color: var(--fg-muted);
  border-radius: var(--radius-sm);
  opacity: 0;
  transition: opacity var(--transition), color var(--transition), background var(--transition);
}

.markdown-body pre:hover .code-copy-btn {
  opacity: 1;
}

.markdown-body .code-copy-btn:hover {
  color: var(--fg);
  background: var(--bg-subtle);
}

.markdown-body .code-copy-btn.copied {
  color: var(--success);
  border-color: var(--success);
}
</style>
