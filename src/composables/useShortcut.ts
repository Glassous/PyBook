import { onMounted, onBeforeUnmount } from 'vue'
import { useDocsStore } from '../stores/docs'
import { useTheme } from './useTheme'

export function useShortcut() {
  const docs = useDocsStore()
  const { cycle: toggleThemeCycle } = useTheme()

  function isMac(): boolean {
    return /mac|iphone|ipad|ipod/i.test(navigator.platform)
  }

  function onKeydown(e: KeyboardEvent) {
    const mod = isMac() ? e.metaKey : e.ctrlKey
    const key = e.key.toLowerCase()

    // ⌘K / Ctrl+K - open search
    if (mod && key === 'k') {
      e.preventDefault()
      docs.openSearch()
      return
    }

    // ⌘P / Ctrl+P - same as search
    if (mod && key === 'p') {
      e.preventDefault()
      docs.openSearch()
      return
    }

    // ⌘B / Ctrl+B - toggle sidebar
    if (mod && key === 'b') {
      e.preventDefault()
      docs.toggleSidebar()
      return
    }

    // ⌘\ / Ctrl+\ - toggle outline
    if (mod && key === '\\') {
      e.preventDefault()
      docs.toggleOutline()
      return
    }

    // ⌘W / Ctrl+W - close active tab
    if (mod && key === 'w') {
      e.preventDefault()
      if (docs.activeTabId) docs.closeTab(docs.activeTabId)
      return
    }

    // Alt+← / Alt+→ - history navigation
    if (e.altKey && !e.metaKey && !e.ctrlKey && e.key === 'ArrowLeft') {
      e.preventDefault()
      if (docs.canGoBack) docs.goBack()
      return
    }
    if (e.altKey && !e.metaKey && !e.ctrlKey && e.key === 'ArrowRight') {
      e.preventDefault()
      if (docs.canGoForward) docs.goForward()
      return
    }

    // ⌘T / Ctrl+T - cycle theme
    if (mod && key === 't') {
      e.preventDefault()
      toggleThemeCycle()
      return
    }

    // Escape - close search
    if (e.key === 'Escape' && docs.searchOpen) {
      e.preventDefault()
      docs.closeSearch()
      return
    }
  }

  onMounted(() => {
    window.addEventListener('keydown', onKeydown)
  })
  onBeforeUnmount(() => {
    window.removeEventListener('keydown', onKeydown)
  })
}
