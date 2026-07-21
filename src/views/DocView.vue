<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useDocsStore } from '../stores/docs'
import { useTheme } from '../composables/useTheme'
import { useShortcut } from '../composables/useShortcut'
import TopBar from '../components/TopBar.vue'
import TheSidebar from '../components/Sidebar/TheSidebar.vue'
import TheContent from '../components/Content/TheContent.vue'
import SearchPalette from '../components/SearchPalette.vue'

const docs = useDocsStore()
const { sidebarCollapsed } = storeToRefs(docs)
const { load: loadTheme, cleanup: cleanupTheme } = useTheme()
useShortcut()

const isMobile = ref(false)
const mobileSidebarOpen = ref(false)

function checkResponsive() {
  isMobile.value = window.innerWidth < 768
  if (isMobile.value) {
    mobileSidebarOpen.value = false
  }
}

onMounted(async () => {
  loadTheme()
  await docs.loadManifest()
  checkResponsive()
  window.addEventListener('resize', checkResponsive)
  // Open first leaf as default
  if (docs.flatLeaves.length && !docs.activeTabId) {
    const first = docs.flatLeaves[0]
    docs.openTab(first.fullPath)
  }
})

onBeforeUnmount(() => {
  cleanupTheme()
  window.removeEventListener('resize', checkResponsive)
})

const showSidebarDrawer = computed(() => isMobile.value && mobileSidebarOpen.value)
</script>

<template>
  <div class="app">
    <TopBar
      v-if="isMobile"
      @menu-click="mobileSidebarOpen = true"
    />
    <TopBar v-else />

    <div class="body">
      <!-- Desktop sidebar -->
      <aside
        v-if="!isMobile && !sidebarCollapsed"
        class="sidebar-desktop"
        :style="{ width: docs.sidebarWidth + 'px' }"
      >
        <TheSidebar />
      </aside>

      <!-- Mobile drawer -->
      <Transition name="drawer">
        <div v-if="showSidebarDrawer" class="sidebar-mobile" @click.self="mobileSidebarOpen = false">
          <div class="drawer-panel">
            <TheSidebar />
          </div>
        </div>
      </Transition>

      <main class="main">
        <TheContent />
      </main>
    </div>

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
  flex-shrink: 0;
  border-right: 1px solid var(--border);
  background: var(--bg);
  overflow: hidden;
}

.sidebar-mobile {
  position: fixed;
  inset: 0;
  z-index: 1200;
  background: rgba(0, 0, 0, 0.4);
}

.drawer-panel {
  width: 280px;
  max-width: 85vw;
  height: 100%;
  background: var(--bg);
  border-right: 1px solid var(--border);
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
</style>
