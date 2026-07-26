<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, reactive, computed, nextTick, watch } from 'vue'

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
const position = reactive({ x: props.x, y: props.y })
const activeIndex = ref(-1)

const actionable = computed(() => {
  const indices: number[] = []
  props.items.forEach((item, i) => {
    if (!item.divider && !item.disabled) indices.push(i)
  })
  return indices
})

function adjustPosition() {
  if (!menuRef.value) return
  const rect = menuRef.value.getBoundingClientRect()
  const { innerWidth: vw, innerHeight: vh } = window
  let adjX = position.x
  let adjY = position.y
  if (rect.right > vw) adjX = vw - rect.width - 8
  if (rect.bottom > vh) adjY = vh - rect.height - 8
  position.x = Math.max(4, adjX)
  position.y = Math.max(4, adjY)
}

watch(
  () => [props.x, props.y],
  () => {
    position.x = props.x
    position.y = props.y
    activeIndex.value = -1
    nextTick(adjustPosition)
  }
)

onMounted(async () => {
  await nextTick()
  adjustPosition()
})

function onDocClick(e: MouseEvent) {
  if (e.button !== 0) return
  if (menuRef.value && !menuRef.value.contains(e.target as Node)) {
    emit('close')
  }
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    emit('close')
    return
  }
  if (actionable.value.length === 0) return

  if (e.key === 'ArrowDown') {
    e.preventDefault()
    const idx = actionable.value.indexOf(activeIndex.value)
    activeIndex.value = idx < actionable.value.length - 1
      ? actionable.value[idx + 1]
      : actionable.value[0]
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    const idx = actionable.value.indexOf(activeIndex.value)
    activeIndex.value = idx > 0
      ? actionable.value[idx - 1]
      : actionable.value[actionable.value.length - 1]
  } else if (e.key === 'Enter') {
    e.preventDefault()
    if (activeIndex.value >= 0) {
      const item = props.items[activeIndex.value]
      if (item && !item.divider && !item.disabled) {
        select(item)
      }
    }
  }
}

onMounted(() => {
  document.addEventListener('click', onDocClick)
  document.addEventListener('keydown', onKey)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocClick)
  document.removeEventListener('keydown', onKey)
})

function select(item: MenuItem) {
  if (item.disabled || item.divider) return
  emit('select', item.id)
  emit('close')
}
</script>

<template>
  <Teleport to="body">
    <div
      ref="menuRef"
      class="context-menu"
      role="menu"
      :style="{ left: position.x + 'px', top: position.y + 'px' }"
      @mouseleave="activeIndex = -1"
    >
      <template v-for="(item, i) in items" :key="item.id">
        <div v-if="item.divider" class="divider" role="separator" />
        <button
          v-else
          class="item"
          :class="{ disabled: item.disabled, focused: activeIndex === i }"
          :disabled="item.disabled"
          role="menuitem"
          :aria-disabled="item.disabled"
          @click="select(item)"
          @mouseenter="activeIndex = i"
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
  </Teleport>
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
  animation: context-in 0.12s ease;
}

@keyframes context-in {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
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
  cursor: pointer;
}

.item:hover:not(.disabled),
.item.focused:not(.disabled) {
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
