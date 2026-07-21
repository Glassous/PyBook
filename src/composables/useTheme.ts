import { ref, watch, computed, onMounted, onBeforeUnmount } from 'vue'

export type ThemeMode = 'system' | 'light' | 'dark'

const STORAGE_KEY = 'pybooks-theme'

const themeMode = ref<ThemeMode>('system')
const systemPrefersDark = ref(false)

let mql: MediaQueryList | null = null
function onSystemChange(e: MediaQueryListEvent) {
  systemPrefersDark.value = e.matches
}

function applyTheme(mode: ThemeMode) {
  if (mode === 'system') {
    const dark = window.matchMedia('(prefers-color-scheme: dark)').matches
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
  } else {
    document.documentElement.setAttribute('data-theme', mode)
  }
}

export function useTheme() {
  const effectiveTheme = computed<'light' | 'dark'>(() => {
    if (themeMode.value === 'system') {
      return systemPrefersDark.value ? 'dark' : 'light'
    }
    return themeMode.value
  })

  function load() {
    const saved = localStorage.getItem(STORAGE_KEY) as ThemeMode | null
    if (saved === 'light' || saved === 'dark' || saved === 'system') {
      themeMode.value = saved
    } else {
      themeMode.value = 'system'
    }

    mql = window.matchMedia('(prefers-color-scheme: dark)')
    systemPrefersDark.value = mql.matches
    mql.addEventListener('change', onSystemChange)

    applyTheme(themeMode.value)
  }

  function cycle() {
    if (themeMode.value === 'system') {
      themeMode.value = 'light'
    } else if (themeMode.value === 'light') {
      themeMode.value = 'dark'
    } else {
      themeMode.value = 'system'
    }
  }

  function set(mode: ThemeMode) {
    themeMode.value = mode
  }

  watch(themeMode, (val) => {
    applyTheme(val)
    if (val === 'system') {
      localStorage.removeItem(STORAGE_KEY)
    } else {
      localStorage.setItem(STORAGE_KEY, val)
    }
  })

  function cleanup() {
    if (mql) mql.removeEventListener('change', onSystemChange)
  }

  return { themeMode, effectiveTheme, load, cycle, set, cleanup }
}
