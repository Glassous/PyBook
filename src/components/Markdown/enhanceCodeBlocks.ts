const COPY_SVG =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>'

const CHECK_SVG =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>'

export function enhanceCodeBlocks(container: HTMLElement) {
  const blocks = container.querySelectorAll('pre > code')

  blocks.forEach((code) => {
    const pre = code.parentElement as HTMLElement
    if (pre.querySelector('.code-copy-btn')) return
    pre.style.position = 'relative'

    // Ensure the hljs class is present so theme CSS applies
    if (!code.classList.contains('hljs')) {
      code.classList.add('hljs')
    }

    // Language label — bottom-right corner, visible on hover
    const langClass = [...code.classList].find((c) => c.startsWith('language-'))
    const lang = langClass ? langClass.replace('language-', '') : ''
    if (lang) {
      const label = document.createElement('span')
      label.className = 'code-lang-label'
      label.textContent = lang
      pre.appendChild(label)
    }

    // Copy button — top-right corner, visible on hover
    const btn = document.createElement('button')
    btn.className = 'code-copy-btn'
    btn.title = '复制代码'
    btn.innerHTML = COPY_SVG

    btn.addEventListener('click', () => {
      const text = (code as HTMLElement).innerText
      navigator.clipboard?.writeText(text)
      btn.innerHTML = CHECK_SVG
      btn.classList.add('copied')
      setTimeout(() => {
        btn.innerHTML = COPY_SVG
        btn.classList.remove('copied')
      }, 1500)
    })

    pre.appendChild(btn)
  })
}
