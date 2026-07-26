<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useDocsStore } from '../../stores/docs'
import ContextMenu, { type MenuItem } from '../ContextMenu.vue'
import { computed } from 'vue'
import { VueDraggable } from 'vue-draggable-plus'
import type { MoveEvent } from 'sortablejs'
import type { OpenTab } from '../../types/doc'
import IconClose from '../icons/IconClose.vue'
import IconPinFilled from '../icons/IconPinFilled.vue'
import { useContextMenu } from '../../composables/useContextMenu'

const docs = useDocsStore()
const { activeTabId } = storeToRefs(docs)

const { state: contextMenu, onContext, close: closeMenu } = useContextMenu<string>()

// Single source of truth for the draggable list. Setter writes the new order
// back into the store's openTabs array in place.
const tabsList = computed<OpenTab[]>({
  get: () => docs.openTabs,
  set: (val) => {
    docs.openTabs.splice(0, docs.openTabs.length, ...val)
  }
})

// Prevent dragging a tab across the pinned / normal boundary.
function onMove(evt: MoveEvent): boolean | -1 | 1 | void {
  const dragged = (evt as any).draggedContext?.element as OpenTab | undefined
  const related = (evt as any).relatedContext?.element as OpenTab | undefined
  if (!dragged || !related) return
  if (dragged.pinned !== related.pinned) return false
}

function openTab(id: string) {
  docs.setActive(id)
}

function closeTab(id: string, e: Event) {
  e.stopPropagation()
  docs.closeTab(id)
}

function onAuxClick(id: string, e: MouseEvent) {
  if (e.button !== 1) return
  e.stopPropagation()
  docs.closeTab(id)
}

const menuItems = computed<MenuItem[]>(() => {
  if (!contextMenu.value) return []
  const id = contextMenu.value.contextId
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
  const id = contextMenu.value.contextId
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
    <VueDraggable
      v-model="tabsList"
      :animation="200"
      :move="onMove"
      :filter="'.close-btn, .pin-icon'"
      :prevent-on-filter="true"
      :draggable="'.tab'"
      :chosen-class="'sortable-chosen'"
      :ghost-class="'sortable-ghost'"
      :drag-class="'sortable-drag'"
      class="tabs"
    >
      <div
        v-for="tab in tabsList"
        :key="tab.id"
        class="tab"
        :class="{
          active: tab.id === activeTabId,
          pinned: tab.pinned,
          error: !tab.pinned && tab.error
        }"
        :title="tab.title"
        @click="openTab(tab.id)"
        @contextmenu="onContext($event, tab.id)"
        @auxclick="onAuxClick(tab.id, $event)"
      >
        <IconPinFilled v-if="tab.pinned" :size="11" class="pin-icon" />
        <span class="title">{{ tab.title }}</span>
        <template v-if="!tab.pinned">
          <span v-if="tab.loading" class="loading-dot"></span>
          <span v-else-if="tab.error" class="err-dot" :title="tab.error">!</span>
        </template>
        <button class="close-btn" @click="closeTab(tab.id, $event)">
          <IconClose :size="12" />
        </button>
      </div>
    </VueDraggable>

    <ContextMenu
      v-if="contextMenu"
      :items="menuItems"
      :x="contextMenu.x"
      :y="contextMenu.y"
      @select="onMenuSelect"
      @close="closeMenu"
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
  user-select: none;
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

/* Drag states */
.tab.sortable-chosen {
  cursor: grabbing;
}

.tab.sortable-ghost {
  opacity: 0.35;
  background: var(--bg-inset);
}

.tab.sortable-drag {
  cursor: grabbing;
  opacity: 0.95;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.18);
  background: var(--bg);
  color: var(--fg);
}
</style>
