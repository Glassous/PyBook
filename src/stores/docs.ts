import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { DocManifest, DocNode, OpenTab } from '../types/doc'
import { fetchJson, fetchMarkdown } from '../utils/fetchDoc'

interface ResolvedNode {
  node: DocNode
  fullPath: string
  breadcrumb: string[]
}

function resolvePath(node: DocNode, parentPath: string): string {
  return `${parentPath}/${node.path}`
}

function isLeaf(node: DocNode): boolean {
  return !node.children || node.children.length === 0
}

function flatten(
  nodes: DocNode[],
  parentPath: string,
  breadcrumb: string[],
  out: ResolvedNode[]
): void {
  for (const node of nodes) {
    const fullPath = resolvePath(node, parentPath)
    const bc = [...breadcrumb, node.title]
    if (isLeaf(node) && !node.url) {
      out.push({ node, fullPath, breadcrumb: bc })
    } else {
      flatten(node.children ?? [], fullPath, bc, out)
    }
  }
}

export const useDocsStore = defineStore('docs', () => {
  const manifest = ref<DocManifest | null>(null)
  const openTabs = ref<OpenTab[]>([])
  const activeTabId = ref<string | null>(null)
  const recent = ref<string[]>([])
  const history = ref<string[]>([])
  const historyIndex = ref(-1)
  const sidebarCollapsed = ref(false)
  const outlineCollapsed = ref(true)
  const searchOpen = ref(false)
  const sidebarWidth = ref(240)

  const flatLeaves = computed<ResolvedNode[]>(() => {
    if (!manifest.value) return []
    const out: ResolvedNode[] = []
    flatten(manifest.value.children, manifest.value.root, [], out)
    return out
  })

  const activeTab = computed(() =>
    openTabs.value.find((t) => t.id === activeTabId.value) ?? null
  )

  const pinnedTabs = computed(() => openTabs.value.filter((t) => t.pinned))
  const normalTabs = computed(() => openTabs.value.filter((t) => !t.pinned))

  async function loadManifest() {
    if (manifest.value) return
    manifest.value = await fetchJson<DocManifest>('manifest.json')
  }

  function findLeafByPath(path: string): ResolvedNode | undefined {
    return flatLeaves.value.find((l) => l.fullPath.endsWith(path) || l.fullPath === path)
  }

  async function openTab(path: string, opts: { addToHistory?: boolean } = {}) {
    const addHistory = opts.addToHistory ?? true
    await loadManifest()
    const normalized = path.replace(/^\/+/, '')
    const leaf = findLeafByPath(normalized)
    if (!leaf) {
      throw new Error(`未找到章节：${normalized}`)
    }

    const tabId = leaf.fullPath
    let tab = openTabs.value.find((t) => t.id === tabId)
    if (!tab) {
      tab = {
        id: tabId,
        path: leaf.fullPath,
        title: leaf.node.title,
        breadcrumb: leaf.breadcrumb,
        loading: true
      }
      openTabs.value.push(tab)
    }
    activeTabId.value = tabId

    if (addHistory) {
      if (historyIndex.value < history.value.length - 1) {
        history.value = history.value.slice(0, historyIndex.value + 1)
      }
      if (history.value[history.value.length - 1] !== tabId) {
        history.value.push(tabId)
      }
      historyIndex.value = history.value.length - 1
    }

    recent.value = [tabId, ...recent.value.filter((r) => r !== tabId)].slice(0, 20)

    await loadTabContent(tab!)
  }

  async function loadTabContent(tab: OpenTab) {
    tab.loading = true
    tab.error = undefined
    try {
      const mdPath = tab.path.replace(/^\/+/, '')
      await fetchMarkdown(mdPath)
      tab.lastLoadedAt = Date.now()
    } catch (e: any) {
      tab.error = e.message || '加载失败'
    } finally {
      tab.loading = false
    }
  }

  async function reloadActiveTab() {
    if (!activeTab.value) return
    await loadTabContent(activeTab.value)
  }

  function closeTab(id: string) {
    const idx = openTabs.value.findIndex((t) => t.id === id)
    if (idx === -1) return
    openTabs.value.splice(idx, 1)
    if (activeTabId.value === id) {
      const next = openTabs.value[idx] ?? openTabs.value[idx - 1] ?? null
      activeTabId.value = next ? next.id : null
    }
    recent.value = recent.value.filter((r) => r !== id)
  }

  function closeOthers(id: string) {
    openTabs.value = openTabs.value.filter((t) => t.id === id || t.pinned)
    if (!openTabs.value.find((t) => t.id === activeTabId.value)) {
      activeTabId.value = id
    }
  }

  function closeToRight(id: string) {
    const idx = openTabs.value.findIndex((t) => t.id === id)
    if (idx === -1) return
    openTabs.value = openTabs.value.filter((t, i) => i <= idx || t.pinned)
    if (!openTabs.value.find((t) => t.id === activeTabId.value)) {
      activeTabId.value = id
    }
  }

  function closeAll() {
    openTabs.value = openTabs.value.filter((t) => t.pinned)
    activeTabId.value = openTabs.value[0]?.id ?? null
  }

  function togglePin(id: string) {
    const tab = openTabs.value.find((t) => t.id === id)
    if (!tab) return
    tab.pinned = !tab.pinned
    // Re-sort so pinned tabs always precede normal tabs, preserving
    // relative order within each group. Keeps the draggable list consistent.
    const pinned = openTabs.value.filter((t) => t.pinned)
    const normal = openTabs.value.filter((t) => !t.pinned)
    openTabs.value = [...pinned, ...normal]
  }

  function setActive(id: string) {
    activeTabId.value = id
    const tab = openTabs.value.find((t) => t.id === id)
    if (tab) {
      recent.value = [id, ...recent.value.filter((r) => r !== id)].slice(0, 20)
    }
  }

  function goBack() {
    if (historyIndex.value > 0) {
      historyIndex.value--
      const id = history.value[historyIndex.value]
      openTab(id, { addToHistory: false })
    }
  }

  function goForward() {
    if (historyIndex.value < history.value.length - 1) {
      historyIndex.value++
      const id = history.value[historyIndex.value]
      openTab(id, { addToHistory: false })
    }
  }

  const canGoBack = computed(() => historyIndex.value > 0)
  const canGoForward = computed(
    () => historyIndex.value < history.value.length - 1
  )

  function toggleSidebar() {
    sidebarCollapsed.value = !sidebarCollapsed.value
  }

  function toggleOutline() {
    outlineCollapsed.value = !outlineCollapsed.value
  }

  function openSearch() {
    searchOpen.value = true
  }

  function closeSearch() {
    searchOpen.value = false
  }

  // ── Last-session persistence (only one session back) ─────────────
  const SESSION_KEY = 'pybooks-last-session'
  const hasSavedSession = ref(false)

  interface SavedTab {
    path: string
    title: string
    breadcrumb: string[]
    pinned?: boolean
    scrollY?: number
  }

  interface SavedSession {
    tabs: SavedTab[]
    activeTabId: string | null
  }

  function checkSavedSession() {
    hasSavedSession.value = !!localStorage.getItem(SESSION_KEY)
  }

  function saveSession() {
    if (openTabs.value.length === 0) {
      localStorage.removeItem(SESSION_KEY)
      hasSavedSession.value = false
      return
    }
    const session: SavedSession = {
      tabs: openTabs.value.map((t) => ({
        path: t.path,
        title: t.title,
        breadcrumb: t.breadcrumb,
        pinned: t.pinned,
        scrollY: t.scrollY
      })),
      activeTabId: activeTabId.value
    }
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session))
      hasSavedSession.value = true
    } catch {
      // storage might be full / unavailable — silently ignore
    }
  }

  async function restoreSession() {
    const data = localStorage.getItem(SESSION_KEY)
    if (!data) return
    let session: SavedSession
    try {
      session = JSON.parse(data)
    } catch {
      return
    }
    await loadManifest()

    for (const saved of session.tabs) {
      const leaf = findLeafByPath(saved.path)
      if (!leaf) continue // path may no longer exist
      const tabId = leaf.fullPath
      if (openTabs.value.find((t) => t.id === tabId)) continue
      openTabs.value.push({
        id: tabId,
        path: leaf.fullPath,
        title: leaf.node.title,
        breadcrumb: leaf.breadcrumb,
        pinned: saved.pinned,
        scrollY: saved.scrollY,
        loading: false
      })
    }

    const activeId = session.activeTabId
    if (activeId && openTabs.value.find((t) => t.id === activeId)) {
      activeTabId.value = activeId
      const tab = openTabs.value.find((t) => t.id === activeId)!
      if (history.value[history.value.length - 1] !== activeId) {
        history.value.push(activeId)
      }
      historyIndex.value = history.value.length - 1
      recent.value = [activeId, ...recent.value.filter((r) => r !== activeId)].slice(0, 20)
      await loadTabContent(tab)
    }
  }

  return {
    manifest,
    openTabs,
    activeTabId,
    activeTab,
    pinnedTabs,
    normalTabs,
    recent,
    history,
    historyIndex,
    sidebarCollapsed,
    outlineCollapsed,
    searchOpen,
    sidebarWidth,
    flatLeaves,
    canGoBack,
    canGoForward,
    hasSavedSession,
    loadManifest,
    openTab,
    reloadActiveTab,
    closeTab,
    closeOthers,
    closeToRight,
    closeAll,
    togglePin,
    setActive,
    goBack,
    goForward,
    toggleSidebar,
    toggleOutline,
    openSearch,
    closeSearch,
    checkSavedSession,
    saveSession,
    restoreSession
  }
})
