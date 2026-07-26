import { ref } from 'vue'

interface ContextState<T> {
  x: number
  y: number
  contextId: T
}

export function useContextMenu<T = string>() {
  const state = ref<ContextState<T> | null>(null)

  function onContext(e: MouseEvent, contextId: T) {
    e.preventDefault()
    e.stopPropagation()
    state.value = { x: e.clientX, y: e.clientY, contextId }
  }

  function close() {
    state.value = null
  }

  return { state, onContext, close }
}
