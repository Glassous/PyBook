<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useDocsStore } from '../../stores/docs'
import IconClose from '../icons/IconClose.vue'
import IconPinFilled from '../icons/IconPinFilled.vue'

const docs = useDocsStore()
const { openTabs, activeTabId, pinnedTabs, normalTabs } = storeToRefs(docs)

defineEmits<{ close: [] }>()

function select(id: string) {
  docs.setActive(id)
}
</script>

<template>
  <div class="tabs-drawer">
    <div class="header">
      <span class="title">标签页</span>
      <button class="close-btn" @click="$emit('close')" title="关闭">
        <IconClose :size="14" />
      </button>
    </div>
    <div class="list">
      <template v-if="!openTabs.length">
        <p class="empty">暂无打开的标签页</p>
      </template>
      <template v-else>
        <div v-if="pinnedTabs.length" class="section-label">已固定</div>
        <div
          v-for="tab in pinnedTabs"
          :key="tab.id"
          class="item pinned"
          :class="{ active: tab.id === activeTabId }"
          @click="select(tab.id)"
          tabindex="0"
          role="button"
        >
          <IconPinFilled :size="11" class="pin-icon" />
          <span class="label">{{ tab.title }}</span>
          <span
            v-if="tab.loading"
            class="loading-dot"
          ></span>
          <span
            v-else-if="tab.error"
            class="err-dot"
            :title="tab.error"
          >!</span>
          <button
            class="close-x"
            @click.stop="docs.closeTab(tab.id)"
          >
            <IconClose :size="12" />
          </button>
        </div>

        <div v-if="pinnedTabs.length && normalTabs.length" class="section-label">常规</div>
        <div
          v-for="tab in normalTabs"
          :key="tab.id"
          class="item"
          :class="{ active: tab.id === activeTabId, error: tab.error }"
          @click="select(tab.id)"
          tabindex="0"
          role="button"
        >
          <span class="label">{{ tab.title }}</span>
          <span v-if="tab.loading" class="loading-dot"></span>
          <span v-else-if="tab.error" class="err-dot" :title="tab.error">!</span>
          <button
            class="close-x"
            @click.stop="docs.closeTab(tab.id)"
          >
            <IconClose :size="12" />
          </button>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.tabs-drawer {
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

.section-label {
  padding: 8px 14px 4px;
  font-size: 11px;
  color: var(--fg-subtle);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.item {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  text-align: left;
  padding: 10px 14px;
  border: none;
  background: transparent;
  color: var(--fg-muted);
  font-size: 13px;
  font-family: inherit;
  cursor: pointer;
  transition: background var(--transition), color var(--transition);
}

.item:hover {
  background: var(--bg-subtle);
  color: var(--fg);
}

.item:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: -2px;
}

.item.active {
  background: var(--accent-soft);
  color: var(--accent);
}

.item.pinned .pin-icon {
  color: var(--accent);
  flex-shrink: 0;
}

.label {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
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
  0%, 100% { opacity: 0.4; }
  50% { opacity: 1; }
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

.close-x {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border: none;
  background: transparent;
  color: var(--fg-muted);
  border-radius: var(--radius-sm);
  flex-shrink: 0;
}

.close-x:hover {
  background: var(--bg-inset);
  color: var(--danger);
}

.empty {
  padding: 16px 14px;
  color: var(--fg-subtle);
  font-size: 13px;
}
</style>
