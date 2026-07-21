<script setup lang="ts">
import { computed } from 'vue'
import type { DocNode } from '../../types/doc'
import IconChevronRight from '../icons/IconChevronRight.vue'
import IconChevronDown from '../icons/IconChevronDown.vue'
import IconFile from '../icons/IconFile.vue'
import IconFolder from '../icons/IconFolder.vue'
import IconPinFilled from '../icons/IconPinFilled.vue'
import IconClose from '../icons/IconClose.vue'

const props = defineProps<{
  nodes: DocNode[]
  root: string
  filter: string
  buildPath: (node: DocNode, parent: string) => string
  isLeaf: (node: DocNode) => boolean
  isOpened: (fullPath: string) => boolean
  isActive: (fullPath: string) => boolean
  isPinned: (fullPath: string) => boolean
  expanded: Record<string, boolean>
  select: (node: DocNode, fullPath: string) => void
  toggle: (key: string) => void
  close: (fullPath: string, e: Event) => void
  context: (e: MouseEvent, node: DocNode, fullPath: string) => void
}>()

function nodeMatchesFilter(node: DocNode, parentPath: string): boolean {
  const kw = props.filter.trim().toLowerCase()
  if (!kw) return true
  if (node.title.toLowerCase().includes(kw)) return true
  const fullPath = props.buildPath(node, parentPath).toLowerCase()
  if (fullPath.includes(kw)) return true
  if (node.children) {
    return node.children.some((c) => nodeMatchesFilter(c, props.buildPath(node, parentPath)))
  }
  return false
}

const visibleNodes = computed(() =>
  props.nodes.filter((n) => nodeMatchesFilter(n, props.root))
)

function shouldForceExpand(): boolean {
  return props.filter.trim().length > 0
}
</script>

<template>
  <div class="tree">
    <div v-for="node in visibleNodes" :key="node.path" class="node">
      <div
        class="node-row"
        :class="{
          leaf: isLeaf(node),
          branch: !isLeaf(node),
          active: isActive(buildPath(node, root)),
          opened: isOpened(buildPath(node, root))
        }"
        @click="select(node, buildPath(node, root))"
        @contextmenu="context($event, node, buildPath(node, root))"
      >
        <span class="caret" v-if="!isLeaf(node)">
          <IconChevronDown
            v-if="filter.trim() || expanded[buildPath(node, root)] !== false"
            :size="14"
          />
          <IconChevronRight v-else :size="14" />
        </span>
        <span class="caret placeholder" v-else></span>

        <IconFolder v-if="!isLeaf(node)" :size="14" class="node-icon" />
        <IconFile v-else :size="14" class="node-icon" />

        <span class="label">{{ node.title }}</span>

        <span class="badges">
          <IconPinFilled v-if="isPinned(buildPath(node, root))" :size="12" class="pin" />
          <span
            v-if="isLeaf(node) && isOpened(buildPath(node, root))"
            class="dot"
            :class="{ active: isActive(buildPath(node, root)) }"
          ></span>
          <button
            v-if="isLeaf(node) && isOpened(buildPath(node, root))"
            class="close-x"
            title="关闭"
            @click="close(buildPath(node, root), $event)"
          >
            <IconClose :size="12" />
          </button>
        </span>
      </div>
      <div
        v-if="!isLeaf(node) && (filter.trim() || expanded[buildPath(node, root)] !== false) && node.children"
        class="children"
      >
        <SidebarTree
          :nodes="node.children"
          :root="buildPath(node, root)"
          :filter="filter"
          :build-path="buildPath"
          :is-leaf="isLeaf"
          :is-opened="isOpened"
          :is-active="isActive"
          :is-pinned="isPinned"
          :expanded="expanded"
          :select="select"
          :toggle="toggle"
          :close="close"
          :context="context"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.tree {
  user-select: none;
}

.node-row {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 12px 4px 8px;
  cursor: pointer;
  font-size: 13px;
  position: relative;
  color: var(--fg);
  border-left: 2px solid transparent;
  min-height: 28px;
}

.node-row:hover {
  background: var(--bg-subtle);
}

.node-row.leaf {
  color: var(--fg);
}

.node-row.leaf.opened {
  color: var(--fg);
}

.node-row.active {
  background: var(--accent-soft);
  color: var(--accent);
  border-left-color: var(--accent);
}

.node-row.active:hover {
  background: var(--accent-soft);
}

.caret {
  display: inline-flex;
  width: 14px;
  color: var(--fg-muted);
  flex-shrink: 0;
}

.caret.placeholder {
  width: 14px;
}

.node-icon {
  color: var(--fg-muted);
  flex-shrink: 0;
}

.node-row.active .node-icon {
  color: var(--accent);
}

.label {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.badges {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
  margin-left: 4px;
}

.pin {
  color: var(--accent);
}

.dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--fg-subtle);
}

.dot.active {
  background: var(--accent);
}

.close-x {
  display: none;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  border: none;
  background: transparent;
  color: var(--fg-muted);
  border-radius: var(--radius-sm);
}

.node-row:hover .close-x {
  display: inline-flex;
}

.node-row:hover .dot {
  display: none;
}

.close-x:hover {
  background: var(--bg-inset);
  color: var(--danger);
}

.children {
  margin-left: 14px;
}
</style>
