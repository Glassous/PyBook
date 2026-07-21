<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useDocsStore } from '../../stores/docs'
import Breadcrumb from './Breadcrumb.vue'
import TabBar from './TabBar.vue'
import MarkdownView from './MarkdownView.vue'
import Outline from './Outline.vue'

const docs = useDocsStore()
const { outlineCollapsed } = storeToRefs(docs)
</script>

<template>
  <div class="content">
    <Breadcrumb />
    <TabBar v-if="docs.openTabs.length" />
    <div class="content-body">
      <div class="doc-area">
        <MarkdownView />
      </div>
      <Transition name="slide">
        <div v-if="!outlineCollapsed" class="outline-pane">
          <Outline />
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
}

.doc-area {
  flex: 1;
  overflow-y: auto;
  min-width: 0;
}

.outline-pane {
  width: 260px;
  border-left: 1px solid var(--border);
  background: var(--bg);
  flex-shrink: 0;
  overflow-y: auto;
}

.slide-enter-active,
.slide-leave-active {
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.slide-enter-from,
.slide-leave-to {
  transform: translateX(20px);
  opacity: 0;
}
</style>
