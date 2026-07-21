<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'

export interface MenuItem {
  id: string
  label: string
  shortcut?: { mac: string; win: string }
  disabled?: boolean
  divider?: boolean
}

const props = defineProps<{
  items: MenuItem[]
  x: number
  y: number
}>()

const emit = defineEmits<{
  select: [id: string]
  close: []
}>()

const menuRef = ref<HTMLElement | null>(null)

function onDocClick(e: MouseEvent) {
  if (menuRef.value && !menuRef.value.contains(e.target as Node)) {
    emit('close')
  }
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') emit('close')
}

onMounted(() => {
  document.addEventListener('mousedown', onDocClick)
  document.addEventListener('keydown', onKey)
})

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', onDocClick)
  document.removeEventListener('keydown', onKey)
})

function select(item: MenuItem) {
  if (item.disabled || item.divider) return
  emit('select', item.id)
  emit('close')
}
</script>

<template>
  <div
    ref="menuRef"
    class="context-menu"
    :style="{ left: x + 'px', top: y + 'px' }"
  >
    <template v-for="item in items" :key="item.id">
      <div v-if="item.divider" class="divider" />
      <button
        v-else
        class="item"
        :class="{ disabled: item.disabled }"
        :disabled="item.disabled"
        @click="select(item)"
      >
        <span class="label">{{ item.label }}</span>
        <span v-if="item.shortcut" class="shortcut">
          <kbd>{{ item.shortcut.mac }}</kbd>
          <span class="sep">/</span>
          <kbd>{{ item.shortcut.win }}</kbd>
        </span>
      </button>
    </template>
  </div>
</template>

<style scoped>
.context-menu {
  position: fixed;
  z-index: 2000;
  min-width: 200px;
  padding: 4px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-lg);
}

.item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 7px 10px;
  border: none;
  background: transparent;
  color: var(--fg);
  font-size: 13px;
  border-radius: var(--radius-sm);
  text-align: left;
  gap: 16px;
}

.item:hover:not(.disabled) {
  background: var(--accent-soft);
  color: var(--accent);
}

.item.disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.label {
  flex: 1;
}

.shortcut {
  display: inline-flex;
  align-items: center;
  gap: 3px;
}

.sep {
  color: var(--fg-subtle);
  font-size: 10px;
}

kbd {
  font-family: ui-monospace, Menlo, Consolas, monospace;
  font-size: 10px;
  padding: 2px 4px;
  background: var(--bg-inset);
  border: 1px solid var(--border);
  border-radius: 3px;
  color: var(--fg-muted);
}

.divider {
  height: 1px;
  background: var(--border);
  margin: 4px 2px;
}
</style>
