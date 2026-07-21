<script setup lang="ts">
withDefaults(
  defineProps<{
    mac: string
    win: string
    separator?: string
  }>(),
  { separator: '/' }
)
</script>

<template>
  <span class="kbd-hint">
    <kbd>{{ mac }}</kbd>
    <span class="sep">{{ separator }}</span>
    <kbd>{{ win }}</kbd>
  </span>
</template>

<style scoped>
.kbd-hint {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.sep {
  color: var(--fg-subtle);
  font-size: 11px;
  user-select: none;
}

kbd {
  font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
  font-size: 11px;
  line-height: 1;
  padding: 3px 6px;
  background: var(--bg-inset);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  color: var(--fg-muted);
  white-space: nowrap;
}
</style>
