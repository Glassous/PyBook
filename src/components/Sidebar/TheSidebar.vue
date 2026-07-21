<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useDocsStore } from '../../stores/docs'
import type { DocNode } from '../../types/doc'
import IconChevronRight from '../icons/IconChevronRight.vue'
import IconChevronDown from '../icons/IconChevronDown.vue'
import IconFile from '../icons/IconFile.vue'
import IconFolder from '../icons/IconFolder.vue'
import IconPinFilled from '../icons/IconPinFilled.vue'
import IconClose from '../icons/IconClose.vue'
import SidebarTree from './SidebarTree.vue'
import ContextMenu, { type MenuItem } from '../ContextMenu.vue'

const docs = useDocsStore()
const { manifest, openTabs, activeTabId } = storeToRefs(docs)

const filterText = ref('')
const expanded = ref<Record<string, boolean>>({})
const contextMenu = ref<{ x: number; y: number; nodeId: string } | null>(null)

function buildPath(node: DocNode, parentPath: string): string {
  return `${parentPath}/${node.path}`
}

function isLeaf(node: DocNode): boolean {
  return !node.children || node.children.length === 0
}

function isOpened(fullPath: string): boolean {
  return openTabs.value.some((t) => t.id === fullPath)
}

function isActive(fullPath: string): boolean {
  return activeTabId.value === fullPath
}

function isPinned(fullPath: string): boolean {
  return !!openTabs.value.find((t) => t.id === fullPath)?.pinned
}

function selectNode(node: DocNode, fullPath: string) {
  if (isLeaf(node)) {
    docs.openTab(fullPath)
  } else {
    toggle(fullPath)
  }
}

function toggle(key: string) {
  expanded.value[key] = !expanded.value[key]
}

function closeNode(fullPath: string, e: Event) {
  e.stopPropagation()
  docs.closeTab(fullPath)
}

function expandAll() {
  function walk(nodes: DocNode[], parent: string) {
    for (const n of nodes) {
      if (!isLeaf(n)) {
        expanded.value[buildPath(n, parent)] = true
        walk(n.children ?? [], buildPath(n, parent))
      }
    }
  }
  if (manifest.value) walk(manifest.value.children, manifest.value.root)
}

function collapseAll() {
  expanded.value = {}
}

function onContext(e: MouseEvent, node: DocNode, fullPath: string) {
  e.preventDefault()
  e.stopPropagation()
  contextMenu.value = { x: e.clientX, y: e.clientY, nodeId: fullPath }
}

const menuItems = computed<MenuItem[]>(() => {
  if (!contextMenu.value) return []
  const id = contextMenu.value.nodeId
  const opened = isOpened(id)
  return [
    { id: 'open', label: opened ? '切换到此 Tab' : '打开' },
    { id: 'copy', label: '复制路径' },
    { id: 'pin', label: isPinned(id) ? '取消固定' : '固定到顶部' },
    { divider: true, id: 'd1', label: '' },
    { id: 'close', label: '关闭', disabled: !opened, shortcut: { mac: '⌘W', win: 'Ctrl+W' } },
    { id: 'closeOthers', label: '关闭其他', disabled: !opened },
    { id: 'closeRight', label: '关闭右侧', disabled: !opened }
  ]
})

function onMenuSelect(id: string) {
  if (!contextMenu.value) return
  const nodeId = contextMenu.value.nodeId
  switch (id) {
    case 'open':
      docs.openTab(nodeId)
      break
    case 'copy':
      navigator.clipboard?.writeText(nodeId)
      break
    case 'pin':
      if (isOpened(nodeId)) docs.togglePin(nodeId)
      else {
        docs.openTab(nodeId).then(() => docs.togglePin(nodeId))
      }
      break
    case 'close':
      docs.closeTab(nodeId)
      break
    case 'closeOthers':
      docs.closeOthers(nodeId)
      break
    case 'closeRight':
      docs.closeToRight(nodeId)
      break
  }
}

watch(
  manifest,
  (m) => {
    if (m) expandAll()
  },
  { immediate: true }
)
</script>

<template>
  <div class="sidebar">
    <div class="sidebar-header">
      <div class="filter-box">
        <input v-model="filterText" placeholder="过滤目录..." class="filter-input" />
        <button
          v-if="filterText"
          class="filter-clear"
          title="清除"
          @click="filterText = ''"
        >
          <IconClose :size="12" />
        </button>
      </div>
      <div class="header-actions">
        <button class="action-btn" title="全部展开" @click="expandAll">
          <IconChevronDown :size="14" />
        </button>
        <button class="action-btn" title="全部折叠" @click="collapseAll">
          <IconChevronRight :size="14" />
        </button>
      </div>
    </div>

    <div class="tree-scroll">
      <SidebarTree
        v-if="manifest"
        :nodes="manifest.children"
        :root="manifest.root"
        :filter="filterText"
        :build-path="buildPath"
        :is-leaf="isLeaf"
        :is-opened="isOpened"
        :is-active="isActive"
        :is-pinned="isPinned"
        :expanded="expanded"
        :select="selectNode"
        :toggle="toggle"
        :close="closeNode"
        :context="onContext"
      />
    </div>

    <ContextMenu
      v-if="contextMenu"
      :items="menuItems"
      :x="contextMenu.x"
      :y="contextMenu.y"
      @select="onMenuSelect"
      @close="contextMenu = null"
    />
  </div>
</template>

<style scoped>
.sidebar {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.sidebar-header {
  padding: 10px 12px;
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  gap: 6px;
}

.filter-box {
  position: relative;
  flex: 1;
}

.filter-input {
  width: 100%;
  height: 28px;
  padding: 0 28px 0 10px;
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  background: var(--bg-subtle);
  color: var(--fg);
  font-size: 13px;
  font-family: inherit;
  transition: border-color var(--transition);
}

.filter-input:focus {
  outline: none;
  border-color: var(--accent);
}

.filter-clear {
  position: absolute;
  right: 4px;
  top: 50%;
  transform: translateY(-50%);
  border: none;
  background: transparent;
  color: var(--fg-muted);
  display: inline-flex;
  padding: 2px;
  border-radius: var(--radius-sm);
}

.filter-clear:hover {
  color: var(--fg);
  background: var(--bg-inset);
}

.header-actions {
  display: inline-flex;
  gap: 2px;
}

.action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 28px;
  border: none;
  background: transparent;
  color: var(--fg-muted);
  border-radius: var(--radius-sm);
}

.action-btn:hover {
  background: var(--bg-inset);
  color: var(--fg);
}

.tree-scroll {
  flex: 1;
  overflow-y: auto;
  padding: 6px 0 16px;
}
</style>
