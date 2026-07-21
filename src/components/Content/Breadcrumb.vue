<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useDocsStore } from '../../stores/docs'
import Tooltip from '../Tooltip.vue'
import IconRefresh from '../icons/IconRefresh.vue'
import IconList from '../icons/IconList.vue'
import IconSidebar from '../icons/IconSidebar.vue'

const docs = useDocsStore()
const { activeTab, outlineCollapsed } = storeToRefs(docs)

const isMobile = ref(false)

function check() {
  isMobile.value = window.innerWidth < 768
}

onMounted(() => {
  check()
  window.addEventListener('resize', check)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', check)
})
</script>

<template>
  <div v-if="!isMobile" class="breadcrumb">
    <div class="crumbs">
      <template v-if="activeTab">
        <span v-for="(bc, i) in activeTab.breadcrumb" :key="i" class="crumb">
          <span class="sep" v-if="i > 0">›</span>
          <span class="text" :class="{ last: i === activeTab.breadcrumb.length - 1 }">
            {{ bc }}
          </span>
        </span>
      </template>
      <span v-else class="placeholder">Python 手册</span>
    </div>
    <div class="actions">
      <Tooltip placement="bottom">
        <button class="icon-btn" @click="docs.reloadActiveTab">
          <IconRefresh :size="15" />
        </button>
        <template #content>刷新</template>
      </Tooltip>
      <Tooltip placement="bottom">
        <button class="icon-btn" @click="docs.toggleOutline" :class="{ active: !outlineCollapsed }">
          <IconList :size="15" />
        </button>
        <template #content>大纲</template>
      </Tooltip>
    </div>
  </div>
</template>

<style scoped>
.breadcrumb {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 24px;
  border-bottom: 1px solid var(--border);
  background: var(--bg);
  min-height: 40px;
}

.crumbs {
  display: flex;
  align-items: center;
  gap: 2px;
  flex: 1;
  overflow: hidden;
  font-size: 13px;
}

.crumb {
  display: inline-flex;
  align-items: center;
  white-space: nowrap;
}

.sep {
  color: var(--fg-subtle);
  margin: 0 4px;
}

.text {
  color: var(--fg-muted);
}

.text.last {
  color: var(--fg);
  font-weight: 500;
}

.placeholder {
  color: var(--fg-subtle);
  font-size: 13px;
}

.actions {
  display: inline-flex;
  align-items: center;
  gap: 2px;
}

.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: none;
  background: transparent;
  color: var(--fg-muted);
  border-radius: var(--radius-sm);
}

.icon-btn:hover {
  background: var(--bg-subtle);
  color: var(--fg);
}

.icon-btn.active {
  background: var(--accent-soft);
  color: var(--accent);
}
</style>
