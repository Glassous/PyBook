<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useDocsStore } from '../../stores/docs'
import ContextMenu, { type MenuItem } from '../ContextMenu.vue'
import { ref, computed } from 'vue'
import IconClose from '../icons/IconClose.vue'
import IconPinFilled from '../icons/IconPinFilled.vue'

const docs = useDocsStore()
const { pinnedTabs, normalTabs, activeTabId } = storeToRefs(docs)

const contextMenu = ref<{ x: number; y: number; tabId: string } | null>(null)

function openTab(id: string) {
  docs.setActive(id)
}

function closeTab(id: string, e: Event) {
  e.stopPropagation()
  docs.closeTab(id)
}

function onContext(e: MouseEvent, id: string) {
  e.preventDefault()
  e.stopPropagation()
  contextMenu.value = { x: e.clientX, y: e.clientY, tabId: id }
}

const menuItems = computed<MenuItem[]>(() => {
  if (!contextMenu.value) return []
  const id = contextMenu.value.tabId
  const idx = docs.openTabs.findIndex((t) => t.id === id)
  const hasRight = idx >= 0 && idx < docs.openTabs.length - 1
  return [
    { id: 'close', label: '关闭', shortcut: { mac: '⌘W', win: 'Ctrl+W' } },
    { id: 'closeOthers', label: '关闭其他' },
    { id: 'closeRight', label: '关闭右侧', disabled: !hasRight },
    { id: 'closeAll', label: '全部关闭' },
    { divider: true, id: 'd', label: '' },
    { id: 'pin', label: docs.openTabs.find((t) => t.id === id)?.pinned ? '取消固定' : '固定' },
    { id: 'reload', label: '重新加载' }
  ]
})

function onMenuSelect(action: string) {
  if (!contextMenu.value) return
  const id = contextMenu.value.tabId
  switch (action) {
    case 'close':
      docs.closeTab(id)
      break
    case 'closeOthers':
      docs.closeOthers(id)
      break
    case 'closeRight':
      docs.closeToRight(id)
      break
    case 'closeAll':
      docs.closeAll()
      break
    case 'pin':
      docs.togglePin(id)
      break
    case 'reload':
      docs.setActive(id)
      docs.reloadActiveTab()
      break
  }
}
</script>

<template>
  <div class="tabbar">
    <div class="tabs">
      <div
        v-for="tab in pinnedTabs"
        :key="tab.id"
        class="tab pinned"
        :class="{ active: tab.id === activeTabId }"
        @click="openTab(tab.id)"
        @contextmenu="onContext($event, tab.id)"
        @middleclick="closeTab(tab.id, $event)"
      >
        <IconPinFilled :size="11" class="pin-icon" />
        <span class="title">{{ tab.title }}</span>
        <button class="close-btn" @click="closeTab(tab.id, $event)">
          <IconClose :size="12" />
        </button>
      </div>

      <div
        v-for="tab in normalTabs"
        :key="tab.id"
        class="tab"
        :class="{ active: tab.id === activeTabId, error: tab.error }"
        @click="openTab(tab.id)"
        @contextmenu="onContext($event, tab.id)"
        @auxclick="closeTab(tab.id, $event)"
      >
        <span class="title">{{ tab.title }}</span>
        <span v-if="tab.loading" class="loading-dot"></span>
        <span v-else-if="tab.error" class="err-dot" :title="tab.error">!</span>
        <button class="close-btn" @click="closeTab(tab.id, $event)">
          <IconClose :size="12" />
        </button>
      </div>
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
.tabbar {
  height: var(--tabbar-height);
  display: flex;
  border-bottom: 1px solid var(--border);
  background: var(--bg-subtle);
  flex-shrink: 0;
  overflow: hidden;
}

.tabs {
  display: flex;
  align-items: stretch;
  flex: 1;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: thin;
}

.tabs::-webkit-scrollbar {
  height: 4px;
}

.tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 0 10px 0 12px;
  min-width: 110px;
  max-width: 200px;
  cursor: pointer;
  color: var(--fg-muted);
  border-right: 1px solid var(--border);
  position: relative;
  font-size: 13px;
  white-space: nowrap;
  flex-shrink: 0;
  transition: background var(--transition), color var(--transition);
}

.tab:hover {
  background: var(--bg-inset);
  color: var(--fg);
}

.tab.active {
  background: var(--bg);
  color: var(--fg);
}

.tab.active::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 2px;
  background: var(--accent);
}

.tab.pinned {
  min-width: 0;
  padding-left: 10px;
}

.pin-icon {
  color: var(--accent);
  flex-shrink: 0;
}

.title {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
}

.loading-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent);
  animation: pulse 1s infinite;
  flex-shrink: 0;
}

@keyframes pulse {
  0%,
  100% {
    opacity: 0.4;
  }
  50% {
    opacity: 1;
  }
}

.err-dot {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--danger);
  color: #fff;
  font-size: 10px;
  font-weight: bold;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.close-btn {
  display: none;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  border: none;
  background: transparent;
  color: var(--fg-muted);
  border-radius: var(--radius-sm);
  flex-shrink: 0;
}

.tab:hover .close-btn {
  display: inline-flex;
}

.tab:hover .loading-dot,
.tab:hover .err-dot {
  display: none;
}

.close-btn:hover {
  background: var(--bg-inset);
  color: var(--danger);
}
</style>
