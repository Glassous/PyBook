<script setup lang="ts">
import { computed } from 'vue'
import type { DocNode } from '../../types/doc'
import IconChevronRight from '../icons/IconChevronRight.vue'
import IconFile from '../icons/IconFile.vue'
import IconFolder from '../icons/IconFolder.vue'
import IconPinFilled from '../icons/IconPinFilled.vue'
import IconClose from '../icons/IconClose.vue'
import IconExternal from '../icons/IconExternal.vue'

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

function isNodeOpen(node: DocNode): boolean {
  return !!props.filter.trim() || props.expanded[props.buildPath(node, props.root)] === true
}

function openExternal(node: DocNode, e: Event) {
  if (!node.url) return
  e.stopPropagation()
  window.open(node.url, '_blank', 'noopener')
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
        <span class="caret" v-if="!isLeaf(node)" :class="{ open: isNodeOpen(node) }">
          <IconChevronRight :size="14" />
        </span>
        <span class="caret placeholder" v-else></span>

        <img
          v-if="node.icon"
          :src="node.icon"
          alt=""
          class="node-icon node-logo"
          @error="(e) => (e.target as HTMLImageElement).style.display = 'none'"
        />
        <IconFolder v-else-if="!isLeaf(node)" :size="14" class="node-icon" />
        <IconFile v-else :size="14" class="node-icon" />

        <span class="label">{{ node.title }}</span>

        <span class="badges">
          <button
            v-if="node.url"
            class="ext-link"
            title="打开官网"
            @click="openExternal(node, $event)"
          >
            <IconExternal :size="12" />
          </button>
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
        v-if="!isLeaf(node) && node.children"
        class="children-wrap"
        :class="{ open: isNodeOpen(node) }"
      >
        <div class="children-inner">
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
  transition: transform 180ms cubic-bezier(0.4, 0, 0.2, 1);
}

.caret.open {
  transform: rotate(90deg);
}

.caret.placeholder {
  width: 14px;
}

.node-icon {
  color: var(--fg-muted);
  flex-shrink: 0;
}

.node-logo {
  width: 14px;
  height: 14px;
  object-fit: contain;
}

.ext-link {
  display: inline-flex;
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

.ext-link:hover {
  background: var(--bg-inset);
  color: var(--accent);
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

.children-wrap {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 220ms cubic-bezier(0.4, 0, 0.2, 1);
  margin-left: 14px;
}

.children-wrap.open {
  grid-template-rows: 1fr;
}

.children-inner {
  overflow: hidden;
  min-height: 0;
}
</style>
