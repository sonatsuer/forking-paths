/**
 * PNG export.
 *
 * Key decisions:
 * - Do NOT touch the <g class="tree-root"> transform. The tree's coordinate
 *   system is already correct; removing the transform breaks everything.
 * - Embed all document CSS into SVG <defs> so Vue's scoped styles (written as
 *   [data-v-xxx] selectors) apply inside the serialized foreignObject HTML.
 * - Hide interactive controls (.toolbar, .pending-indicator) before capture.
 * - Read SVG dimensions from the element itself (already set by svgW/svgH).
 */
export async function exportPng(svgEl: SVGSVGElement): Promise<void> {
  const width  = Number(svgEl.getAttribute('width'))  || svgEl.clientWidth
  const height = Number(svgEl.getAttribute('height')) || svgEl.clientHeight
  if (!width || !height) throw new Error('SVG has no dimensions')

  const dpr = window.devicePixelRatio || 1

  // ── 1. Clone ──────────────────────────────────────────────────────────────
  const clone = svgEl.cloneNode(true) as SVGSVGElement
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  clone.setAttribute('width',  String(width))
  clone.setAttribute('height', String(height))

  // ── 2. Embed all document CSS so scoped styles survive serialisation ──────
  // Prepend a universal font rule — the serialised SVG has no <body> so
  // the body { font-family } from style.css never gets inherited.
  const css = '* { font-family: system-ui, -apple-system, sans-serif; }\n' + collectDocumentCSS()
  let defs = clone.querySelector('defs')
  if (!defs) {
    defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs')
    clone.insertBefore(defs, clone.firstChild)
  }
  const styleEl = document.createElementNS('http://www.w3.org/2000/svg', 'style')
  styleEl.textContent = css
  defs.appendChild(styleEl)

  // ── 3. Hide interactive / transient elements ───────────────────────────────
  clone.querySelectorAll<HTMLElement>('.toolbar, .pending-indicator').forEach(el => {
    el.style.display = 'none'
  })

  // ── 4. Serialise → base-64 data URI ──────────────────────────────────────
  const svgStr  = new XMLSerializer().serializeToString(clone)
  const bytes   = new TextEncoder().encode(svgStr)
  const binary  = Array.from(bytes, b => String.fromCharCode(b)).join('')
  const dataUri = 'data:image/svg+xml;base64,' + btoa(binary)

  // ── 5. Draw to canvas → download PNG ─────────────────────────────────────
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width  = width  * dpr
      canvas.height = height * dpr
      const ctx = canvas.getContext('2d')
      if (!ctx) { reject(new Error('Could not get 2D canvas context')); return }
      ctx.scale(dpr, dpr)
      ctx.fillStyle = '#0f1117'
      ctx.fillRect(0, 0, width, height)
      ctx.drawImage(img, 0, 0, width, height)
      canvas.toBlob(blob => {
        if (!blob) { reject(new Error('toBlob failed')); return }
        const a = document.createElement('a')
        a.href = URL.createObjectURL(blob)
        a.download = 'forking-paths.png'
        a.click()
        URL.revokeObjectURL(a.href)
        resolve()
      }, 'image/png')
    }
    img.onerror = () => reject(new Error('SVG image load failed'))
    img.src = dataUri
  })
}

function collectDocumentCSS(): string {
  const rules: string[] = []
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      for (const rule of Array.from(sheet.cssRules)) {
        rules.push(rule.cssText)
      }
    } catch { /* skip cross-origin sheets */ }
  }
  return rules.join('\n')
}
