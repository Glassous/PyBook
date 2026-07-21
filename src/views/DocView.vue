<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useDocsStore } from '../stores/docs'
import { useTheme } from '../composables/useTheme'
import { useShortcut } from '../composables/useShortcut'
import TopBar from '../components/TopBar.vue'
import TheSidebar from '../components/Sidebar/TheSidebar.vue'
import TheContent from '../components/Content/TheContent.vue'
import TabsDrawer from '../components/Content/TabsDrawer.vue'
import SearchPalette from '../components/SearchPalette.vue'

const docs = useDocsStore()
const { sidebarCollapsed } = storeToRefs(docs)
const { load: loadTheme, cleanup: cleanupTheme } = useTheme()
useShortcut()

const isMobile = ref(false)
const mobileSidebarOpen = ref(false)
const tabsDrawerOpen = ref(false)

function checkResponsive() {
  isMobile.value = window.innerWidth < 768
  if (isMobile.value) {
    mobileSidebarOpen.value = false
    tabsDrawerOpen.value = false
  }
}

function onPageHide() {
  docs.saveSession()
}

onMounted(async () => {
  loadTheme()
  await docs.loadManifest()
  docs.checkSavedSession()
  checkResponsive()
  window.addEventListener('resize', checkResponsive)
  window.addEventListener('pagehide', onPageHide)
})

onBeforeUnmount(() => {
  cleanupTheme()
  window.removeEventListener('resize', checkResponsive)
  window.removeEventListener('pagehide', onPageHide)
})

const showSidebarDrawer = computed(() => isMobile.value && mobileSidebarOpen.value)
</script>

<template>
  <div class="app">
    <TopBar
      v-if="isMobile"
      @menu-click="mobileSidebarOpen = true"
      @tabs-click="tabsDrawerOpen = !tabsDrawerOpen"
    />
    <TopBar v-else />

    <div class="body">
      <!-- Desktop sidebar -->
      <aside
        v-if="!isMobile"
        class="sidebar-desktop"
        :class="{ collapsed: sidebarCollapsed }"
        :style="{ '--sidebar-width': docs.sidebarWidth + 'px' }"
      >
        <div class="sidebar-inner">
          <TheSidebar />
        </div>
      </aside>

      <!-- Mobile drawer -->
      <Transition name="drawer">
        <div v-if="showSidebarDrawer" class="sidebar-mobile" @click.self="mobileSidebarOpen = false">
          <div class="drawer-panel">
            <TheSidebar mobile @close="mobileSidebarOpen = false" />
          </div>
        </div>
      </Transition>

      <main class="main">
        <TheContent />
      </main>
    </div>

    <!-- Mobile tabs drawer -->
    <Transition name="drawer">
      <div
        v-if="isMobile && tabsDrawerOpen"
        class="tabs-mobile"
        @click.self="tabsDrawerOpen = false"
      >
        <div class="tabs-drawer-panel">
          <TabsDrawer @close="tabsDrawerOpen = false" />
        </div>
      </div>
    </Transition>

    <SearchPalette />
  </div>
</template>

<style scoped>
.app {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
}

.body {
  flex: 1;
  display: flex;
  min-height: 0;
  position: relative;
}

.sidebar-desktop {
  width: var(--sidebar-width);
  flex-shrink: 0;
  border-right: 1px solid var(--border);
  background: var(--bg);
  overflow: hidden;
  transition:
    width 240ms cubic-bezier(0.4, 0, 0.2, 1),
    border-color 200ms ease;
}

.sidebar-desktop.collapsed {
  width: 0;
  border-right-color: transparent;
}

.sidebar-inner {
  width: var(--sidebar-width);
  height: 100%;
  opacity: 1;
  transform: translateX(0);
  transition: opacity 180ms ease 60ms, transform 180ms ease 60ms;
}

.sidebar-desktop.collapsed .sidebar-inner {
  opacity: 0;
  transform: translateX(-12px);
  transition: opacity 120ms ease, transform 120ms ease;
}

.sidebar-mobile {
  position: fixed;
  inset: 0;
  z-index: 1200;
  background: rgba(0, 0, 0, 0.4);
}

.drawer-panel {
  width: 320px;
  max-width: 90vw;
  height: 100%;
  background: var(--bg);
  border-right: 1px solid var(--border);
  transform: translateX(0);
  transition: transform 240ms cubic-bezier(0.4, 0, 0.2, 1);
}

.main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  background: var(--bg);
}

.drawer-enter-active,
.drawer-leave-active {
  transition: opacity 0.2s ease;
}

.drawer-enter-from,
.drawer-leave-to {
  opacity: 0;
}

.drawer-enter-active .drawer-panel,
.drawer-leave-active .drawer-panel {
  transition: transform 240ms cubic-bezier(0.4, 0, 0.2, 1);
}

.drawer-enter-from .drawer-panel,
.drawer-leave-to .drawer-panel {
  transform: translateX(-100%);
}

.tabs-mobile {
  position: fixed;
  inset: 0;
  z-index: 1150;
  background: rgba(0, 0, 0, 0.4);
}

.tabs-drawer-panel {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 300px;
  max-width: 90vw;
  height: 100%;
  background: var(--bg);
  border-left: 1px solid var(--border);
}

.drawer-enter-active .tabs-drawer-panel,
.drawer-leave-active .tabs-drawer-panel {
  transition: transform 240ms cubic-bezier(0.4, 0, 0.2, 1);
}

.drawer-enter-from .tabs-drawer-panel,
.drawer-leave-to .tabs-drawer-panel {
  transform: translateX(100%);
}
</style>
