<script setup lang="ts">
import { ref } from 'vue'
import type { DocNode } from '../types/doc'

const props = defineProps<{
  nodes: DocNode[]
  root: string
  buildPath: (node: DocNode, parent: string) => string
  isLeaf: (node: DocNode) => boolean
  select: (node: DocNode, fullPath: string) => void
}>()

const expanded = ref<Record<string, boolean>>({})

function toggle(key: string) {
  expanded.value[key] = !expanded.value[key]
}
</script>

<template>
  <div class="tree">
    <div v-for="node in nodes" :key="node.path" class="node">
      <div
        class="node-row"
        :class="isLeaf(node) ? 'leaf' : 'branch'"
        @click="isLeaf(node) ? select(node, buildPath(node, root)) : toggle(buildPath(node, root))"
      >
        <span class="icon">
          {{ isLeaf(node) ? '•' : expanded[buildPath(node, root)] === false ? '▸' : '▾' }}
        </span>
        <span class="label">{{ node.title }}</span>
      </div>
      <div
        v-if="!isLeaf(node) && expanded[buildPath(node, root)] !== false && node.children"
        class="children"
      >
        <SidebarTree
          :nodes="node.children"
          :root="buildPath(node, root)"
          :build-path="buildPath"
          :is-leaf="isLeaf"
          :select="select"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.node-row {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 16px;
  cursor: pointer;
  font-size: 14px;
  user-select: none;
}
.node-row:hover {
  background: var(--color-hover);
}
.node-row.leaf {
  padding-left: 28px;
}
.icon {
  width: 14px;
  color: var(--color-muted);
  font-size: 12px;
}
.children {
  margin-left: 12px;
}
</style>
