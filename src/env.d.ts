import type { ImportMetaEnv } from 'vite'

interface ImportMetaEnvWithDocs extends ImportMetaEnv {
  VITE_DOCS_BASE?: string
}

declare global {
  interface ImportMeta {
    env: ImportMetaEnvWithDocs
  }
}
