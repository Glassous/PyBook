import MarkdownIt from 'markdown-it'
import hljs from 'highlight.js/lib/core'
import python from 'highlight.js/lib/languages/python'
import bash from 'highlight.js/lib/languages/bash'
import json from 'highlight.js/lib/languages/json'
import yaml from 'highlight.js/lib/languages/yaml'
import sql from 'highlight.js/lib/languages/sql'
import javascript from 'highlight.js/lib/languages/javascript'
import typescript from 'highlight.js/lib/languages/typescript'

hljs.registerLanguage('python', python)
hljs.registerLanguage('bash', bash)
hljs.registerLanguage('shell', bash)
hljs.registerLanguage('json', json)
hljs.registerLanguage('yaml', yaml)
hljs.registerLanguage('sql', sql)
hljs.registerLanguage('javascript', javascript)
hljs.registerLanguage('typescript', typescript)

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-')
}

export function createMd(): MarkdownIt {
  const md = new MarkdownIt({
    html: true,
    linkify: true,
    breaks: false,
    typographer: false,
    highlight(code, lang) {
      if (lang && hljs.getLanguage(lang)) {
        try {
          return hljs.highlight(code, { language: lang }).value
        } catch {
          // fall through
        }
      }
      try {
        return hljs.highlightAuto(code).value
      } catch {
        // fall through
      }
      return ''
    }
  })

  return md
}

export function installHeadingAnchors(
  md: MarkdownIt,
  onHeading: (level: number, text: string, id: string) => void
) {
  md.renderer.rules.heading_open = function (tokens, idx) {
    const token = tokens[idx]
    const level = token.markup.length
    const next = tokens[idx + 1]
    const text = next?.content ?? ''
    const id = slugify(text)
    onHeading(level, text, id)
    return `<h${level} id="${id}" data-anchor="${id}">`
  }

  md.renderer.rules.heading_close = function (tokens, idx) {
    const level = tokens[idx].markup.length
    return `</h${level}>`
  }
}
