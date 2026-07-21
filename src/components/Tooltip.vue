<script setup lang="ts">
import { ref, nextTick } from 'vue'

const props = withDefaults(
  defineProps<{
    placement?: 'top' | 'bottom' | 'left' | 'right'
    delay?: number
  }>(),
  { placement: 'bottom', delay: 400 }
)

const tooltipRef = ref<HTMLElement | null>(null)
const offsetStyle = ref<{ transform?: string }>({})

function onMouseEnter() {
  nextTick(() => {
    if (!tooltipRef.value) return
    const rect = tooltipRef.value.getBoundingClientRect()
    const padding = 8 // 最小边距
    const viewportWidth = window.innerWidth
    
    // 重置
    offsetStyle.value = {}
    
    if (props.placement === 'top' || props.placement === 'bottom') {
      const currentTransform = props.placement === 'top' 
        ? 'translateY(-6px)' 
        : 'translateY(6px)'

      if (rect.left < padding) {
        const overflow = padding - rect.left
        offsetStyle.value = {
          transform: `translateX(calc(-50% + ${overflow}px)) ${currentTransform}`
        }
      } else if (rect.right > viewportWidth - padding) {
        const overflow = rect.right - (viewportWidth - padding)
        offsetStyle.value = {
          transform: `translateX(calc(-50% - ${overflow}px)) ${currentTransform}`
        }
      }
    }
  })
}

function onMouseLeave() {
  offsetStyle.value = {}
}
</script>

<template>
  <span class="tooltip-wrap" @mouseenter="onMouseEnter" @mouseleave="onMouseLeave">
    <slot />
    <span
      ref="tooltipRef"
      class="tooltip"
      :class="placement"
      :style="offsetStyle"
    >
      <slot name="content" />
    </span>
  </span>
</template>

<style scoped>
.tooltip-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
}

.tooltip {
  position: absolute;
  z-index: 1000;
  padding: 6px 10px;
  background: var(--bg-inset);
  color: var(--fg);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-md);
  font-size: 12px;
  white-space: nowrap;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.15s ease, transform 0.15s ease;
}

.tooltip-wrap:hover .tooltip {
  opacity: 1;
  transition-delay: 400ms;
}

.tooltip.top {
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%) translateY(-6px);
  margin-bottom: 4px;
}

.tooltip.bottom {
  top: 100%;
  left: 50%;
  transform: translateX(-50%) translateY(6px);
  margin-top: 4px;
}

.tooltip.left {
  right: 100%;
  top: 50%;
  transform: translateY(-50%) translateX(-6px);
  margin-right: 4px;
}

.tooltip.right {
  left: 100%;
  top: 50%;
  transform: translateY(-50%) translateX(6px);
  margin-left: 4px;
}
</style>

