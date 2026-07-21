const BASE = import.meta.env.VITE_DOCS_BASE ?? 'https://booksfiles.glassous.top/Python'

export function docUrl(relPath: string): string {
  if (!relPath) return ''
  const normalized = relPath.replace(/^\/+/, '')
  const baseClean = BASE.replace(/\/+$/, '')
  return `${baseClean}/${normalized}`
}

export async function fetchJson<T>(relPath: string): Promise<T> {
  const res = await fetch(docUrl(relPath), {
    cache: 'no-cache'
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return (await res.json()) as T
}

export async function fetchMarkdown(relPath: string): Promise<string> {
  const res = await fetch(docUrl(relPath), {
    cache: 'no-cache'
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return await res.text()
}

