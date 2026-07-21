<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useDocsStore } from '../../stores/docs'
import Breadcrumb from './Breadcrumb.vue'
import TabBar from './TabBar.vue'
import MarkdownView from './MarkdownView.vue'
import Outline from './Outline.vue'

const docs = useDocsStore()
const { outlineCollapsed } = storeToRefs(docs)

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
  <div class="content">
    <Breadcrumb />
    <TabBar v-if="!isMobile && docs.openTabs.length" />
    <div class="content-body">
      <div class="doc-area">
        <MarkdownView />
      </div>

      <!-- Desktop inline outline: width transition synced with doc-area -->
      <aside
        v-if="!isMobile"
        class="outline-pane"
        :class="{ collapsed: outlineCollapsed }"
      >
        <div class="outline-inner">
          <Outline />
        </div>
      </aside>

      <!-- Mobile overlay outline drawer -->
      <Transition name="outline-drawer">
        <div
          v-if="isMobile && !outlineCollapsed"
          class="outline-overlay"
          @click.self="docs.outlineCollapsed = true"
        >
          <div class="outline-drawer-panel">
            <Outline />
          </div>
        </div>
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.content {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  height: 100%;
}

.content-body {
  flex: 1;
  display: flex;
  min-height: 0;
  overflow: hidden;
  position: relative;
}

.doc-area {
  flex: 1;
  overflow-y: auto;
  min-width: 0;
}

/* Desktop outline: width transition synced with doc-area flex recalc */
.outline-pane {
  width: 260px;
  flex-shrink: 0;
  border-left: 1px solid var(--border);
  background: var(--bg);
  overflow: hidden;
  transition:
    width 240ms cubic-bezier(0.4, 0, 0.2, 1),
    border-color 200ms ease;
}

.outline-pane.collapsed {
  width: 0;
  border-left-color: transparent;
}

.outline-inner {
  width: 260px;
  height: 100%;
  opacity: 1;
  transform: translateX(0);
  transition: opacity 180ms ease 60ms, transform 180ms ease 60ms;
}

.outline-pane.collapsed .outline-inner {
  opacity: 0;
  transform: translateX(12px);
  transition: opacity 120ms ease, transform 120ms ease;
}

/* Mobile overlay outline */
.outline-overlay {
  position: fixed;
  inset: 0;
  z-index: 1100;
  background: rgba(0, 0, 0, 0.4);
}

.outline-drawer-panel {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 300px;
  max-width: 90vw;
  background: var(--bg);
  border-left: 1px solid var(--border);
}

.outline-drawer-enter-active,
.outline-drawer-leave-active {
  transition: opacity 0.2s ease;
}

.outline-drawer-enter-from,
.outline-drawer-leave-to {
  opacity: 0;
}

.outline-drawer-enter-active .outline-drawer-panel,
.outline-drawer-leave-active .outline-drawer-panel {
  transition: transform 240ms cubic-bezier(0.4, 0, 0.2, 1);
}

.outline-drawer-enter-from .outline-drawer-panel,
.outline-drawer-leave-to .outline-drawer-panel {
  transform: translateX(100%);
}
</style>
