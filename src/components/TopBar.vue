<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { ref, onMounted, computed } from 'vue'
import { useDocsStore } from '../stores/docs'
import { useTheme } from '../composables/useTheme'
import Tooltip from './Tooltip.vue'
import KbdHint from './KbdHint.vue'
import IconMenu from './icons/IconMenu.vue'
import IconSearch from './icons/IconSearch.vue'
import IconSun from './icons/IconSun.vue'
import IconMoon from './icons/IconMoon.vue'
import IconMonitor from './icons/IconMonitor.vue'
import IconArrowLeft from './icons/IconArrowLeft.vue'
import IconArrowRight from './icons/IconArrowRight.vue'
import IconRefresh from './icons/IconRefresh.vue'
import IconList from './icons/IconList.vue'
import IconTabs from './icons/IconTabs.vue'

const docs = useDocsStore()
const { sidebarCollapsed, outlineCollapsed, activeTab, canGoBack, canGoForward } = storeToRefs(docs)
const { effectiveTheme, themeMode, cycle } = useTheme()

const isMobile = ref(false)
const isMac = ref(false)

onMounted(() => {
  isMobile.value = window.innerWidth < 768
  isMac.value = /mac|iphone|ipad|ipod/i.test(navigator.platform)
  window.addEventListener('resize', () => {
    isMobile.value = window.innerWidth < 768
  })
})

const emit = defineEmits<{ menuClick: []; tabsClick: [] }>()

const themeLabel = computed(() => {
  if (themeMode.value === 'system') return '跟随系统'
  if (themeMode.value === 'light') return '浅色模式'
  return '深色模式'
})
</script>

<template>
  <header class="topbar" :class="{ mobile: isMobile }">
    <div class="row row-1">
      <div class="left">
        <Tooltip placement="bottom">
          <button
            class="icon-btn"
            @click="isMobile ? emit('menuClick') : docs.toggleSidebar()"
          >
            <IconMenu :size="18" />
          </button>
          <template #content>
            <span>{{ isMobile ? '打开侧栏' : (sidebarCollapsed ? '展开侧栏' : '折叠侧栏') }} <KbdHint v-if="!isMobile" mac="⌘B" win="Ctrl+B" /></span>
          </template>
        </Tooltip>

        <img
          v-if="isMobile"
          src="/python-logo.svg"
          alt=""
          class="brand-logo"
          @click="emit('menuClick')"
        />

        <Tooltip placement="bottom">
          <button class="icon-btn" :disabled="!canGoBack" @click="docs.goBack">
            <IconArrowLeft :size="16" />
          </button>
          <template #content>
            <span>后退 <KbdHint mac="Alt+←" win="Alt+←" /></span>
          </template>
        </Tooltip>

        <Tooltip placement="bottom">
          <button class="icon-btn" :disabled="!canGoForward" @click="docs.goForward">
            <IconArrowRight :size="16" />
          </button>
          <template #content>
            <span>前进 <KbdHint mac="Alt+→" win="Alt+→" /></span>
          </template>
        </Tooltip>

        <span v-if="!isMobile" class="brand">
          <img src="/python-logo.svg" alt="" class="brand-logo" />
          {{ docs.manifest?.title ?? 'Python 手册' }}
        </span>
      </div>

      <div v-if="!isMobile" class="center">
        <button class="search-trigger" @click="docs.openSearch">
          <IconSearch :size="14" />
          <span class="search-placeholder">搜索章节...</span>
          <KbdHint mac="⌘K" win="Ctrl+K" />
        </button>
      </div>

      <div class="right">
        <Tooltip placement="bottom">
          <button class="icon-btn" @click="cycle">
            <IconMonitor v-if="themeMode === 'system'" :size="18" />
            <IconSun v-else-if="themeMode === 'dark'" :size="18" />
            <IconMoon v-else :size="18" />
          </button>
          <template #content>
            <span>{{ themeLabel }} <KbdHint v-if="!isMobile" mac="⌘T" win="Ctrl+T" /></span>
          </template>
        </Tooltip>
      </div>
    </div>

    <div v-if="isMobile" class="row row-2">
      <button class="search-trigger" @click="docs.openSearch">
        <IconSearch :size="14" />
        <span class="search-placeholder">{{ activeTab ? activeTab.title : '搜索章节...' }}</span>
      </button>
      <Tooltip placement="bottom">
        <button
          class="icon-btn"
          :disabled="!activeTab"
          @click="docs.reloadActiveTab"
        >
          <IconRefresh :size="15" />
        </button>
        <template #content>刷新</template>
      </Tooltip>
      <Tooltip placement="bottom">
        <button class="icon-btn" @click="emit('tabsClick')">
          <IconTabs :size="16" />
        </button>
        <template #content>标签页</template>
      </Tooltip>
      <Tooltip placement="bottom">
        <button
          class="icon-btn"
          :class="{ active: !outlineCollapsed }"
          @click="docs.toggleOutline"
        >
          <IconList :size="15" />
        </button>
        <template #content>大纲</template>
      </Tooltip>
    </div>
  </header>
</template>

<style scoped>
.topbar {
  height: var(--topbar-height);
  display: flex;
  align-items: center;
  padding: 0 16px;
  border-bottom: 1px solid var(--border);
  background: var(--bg);
  gap: 16px;
  flex-shrink: 0;
}

.topbar.mobile {
  height: auto;
  flex-direction: column;
  padding: 0;
  gap: 0;
}

.row {
  display: flex;
  align-items: center;
  gap: 16px;
  width: 100%;
}

.topbar.mobile .row-1 {
  padding: 0 12px;
  height: var(--topbar-height);
  gap: 8px;
}

.topbar.mobile .row-2 {
  padding: 8px 12px;
  border-top: 1px solid var(--border);
  gap: 6px;
}

.left {
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
}

.topbar.mobile .left {
  flex: 1;
}

.topbar.mobile .right {
  min-width: 0;
}

.center {
  flex: 1;
  display: flex;
  justify-content: center;
  max-width: 480px;
  margin: 0 auto;
}

.topbar.mobile .row-2 .search-trigger {
  flex: 1;
}

.right {
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: 40px;
  justify-content: flex-end;
}

.brand {
  font-size: 14px;
  font-weight: 600;
  margin-left: 8px;
  white-space: nowrap;
  color: var(--fg);
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.brand-logo {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
}

.topbar.mobile .row-1 .brand-logo {
  width: 22px;
  height: 22px;
  cursor: pointer;
}

.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: none;
  background: transparent;
  border-radius: var(--radius-md);
  color: var(--fg-muted);
  transition: background var(--transition), color var(--transition);
}

.icon-btn:hover:not(:disabled) {
  background: var(--bg-subtle);
  color: var(--fg);
}

.icon-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.icon-btn.active {
  background: var(--accent-soft);
  color: var(--accent);
}

.search-trigger {
  width: 100%;
  height: 32px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 10px;
  background: var(--bg-subtle);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  color: var(--fg-muted);
  font-size: 13px;
  transition: border-color var(--transition), background var(--transition);
}

.search-trigger:hover {
  border-color: var(--border-strong);
  background: var(--bg-inset);
}

.search-placeholder {
  flex: 1;
  text-align: left;
}
</style>
