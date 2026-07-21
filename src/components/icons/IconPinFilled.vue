<script setup lang="ts">
import IconBase from './IconBase.vue'
</script>

<template>
  <IconBase v-bind="$attrs" fill="currentColor">
    <path d="M12 17V22" stroke="none" />
    <path d="M5 17h14l-1.5-3V9a7.5 7.5 0 0 0-15 0v5z" stroke="currentColor" />
    <path d="M9 17a3 3 0 0 0 6 0" stroke="currentColor" />
    <circle cx="12" cy="7" r="2" stroke="none" fill="currentColor" />
  </IconBase>
</template>
