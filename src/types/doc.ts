export interface DocNode {
  title: string
  path: string
  children?: DocNode[]
  url?: string
  icon?: string
}

export interface DocManifest {
  title: string
  version: string
  root: string
  children: DocNode[]
}

export interface OpenTab {
  id: string
  path: string
  title: string
  breadcrumb: string[]
  pinned?: boolean
  error?: string
  loading?: boolean
  lastLoadedAt?: number
  scrollY?: number
}
