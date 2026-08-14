import type { UserPage, Postit } from './userPages'

/* ────────────────────────────────────────────────────────────────────────────
   Export a browser-created page to the file-based MDX format, so it can be
   "promoted" into the project (committed, deployed, public). Produces the .mdx
   text and, when the image is a local data URL, the image file too.
   ──────────────────────────────────────────────────────────────────────────── */

function yaml(value: string): string {
  // a safe double-quoted YAML scalar
  return JSON.stringify(value)
}

/** Escape text for use as JSX children inside MDX (`<`, `>`, `{`, `}`). */
function jsxText(s: string): string {
  return s.replace(/[<>{}]/g, (c) => `&#${c.charCodeAt(0)};`)
}

function imageExt(dataUrl: string): string {
  const m = /^data:image\/([a-z0-9.+-]+)/i.exec(dataUrl)
  const sub = (m?.[1] ?? 'png').toLowerCase()
  return sub === 'jpeg' ? 'jpg' : sub
}

function postitTag(p: Postit): string {
  const attrs = [
    `x="${Math.round(p.x)}%"`,
    `y="${Math.round(p.y)}%"`,
    `rotate={${Math.round(p.rotate)}}`,
    p.tone !== 'paper' ? `tone="${p.tone}"` : '',
    `width={${Math.round(p.width)}}`,
  ]
    .filter(Boolean)
    .join(' ')
  return `  <Postit ${attrs}>${jsxText(p.text)}</Postit>`
}

export function toMdx(page: UserPage): string {
  const ext = page.image?.startsWith('data:') ? imageExt(page.image) : 'png'
  const imgSrc = page.image
    ? page.image.startsWith('data:')
      ? `/pages/${page.slug}.${ext}`
      : page.image
    : undefined

  const fm: string[] = ['---']
  fm.push(`title: ${yaml(page.title)}`)
  fm.push(`date: ${page.date}`)
  fm.push(`mood: ${yaml(page.mood)}`)
  fm.push(`tags: [${page.tags.join(', ')}]`)
  fm.push(`kind: ${page.kind}`)
  fm.push(`number: ${page.number}`)
  if (page.symbol) fm.push(`symbol: ${page.symbol}`)
  if (imgSrc) fm.push('layout: wide')
  if (page.excerpt) fm.push(`excerpt: ${yaml(page.excerpt)}`)
  if (page.notes && page.notes.length) {
    fm.push('notes:')
    page.notes.forEach((n) => fm.push(`  - ${yaml(n)}`))
  }
  fm.push('---', '')

  const body: string[] = []
  if (imgSrc) {
    if (page.postits.length) {
      body.push(`<Pinboard src="${imgSrc}" caption=${yaml(page.title)}>`)
      page.postits.forEach((p) => body.push(postitTag(p)))
      body.push('</Pinboard>', '')
    } else {
      body.push(`<Plate src="${imgSrc}" label=${yaml(page.title)} wide />`, '')
    }
  } else if (page.postits.length) {
    page.postits.forEach((p) => body.push(`<Postit>${jsxText(p.text)}</Postit>`, ''))
  }
  if (page.text) body.push(page.text.trim(), '')

  return fm.join('\n') + body.join('\n')
}

function download(filename: string, blob: Blob): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [head, b64] = dataUrl.split(',')
  const mime = /data:([^;]+)/.exec(head)?.[1] ?? 'image/png'
  const bin = atob(b64)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return new Blob([bytes], { type: mime })
}

/** Trigger downloads of the page's .mdx and (if local) its image. Returns a
    short instruction string for where the files go. */
export function exportUserPage(page: UserPage): string {
  const prefix = String(page.number).padStart(3, '0')
  download(`${prefix}-${page.slug}.mdx`, new Blob([toMdx(page)], { type: 'text/markdown' }))

  if (page.image?.startsWith('data:')) {
    const ext = imageExt(page.image)
    download(`${page.slug}.${ext}`, dataUrlToBlob(page.image))
    return `Baixados: ${prefix}-${page.slug}.mdx → src/content/pages/ · ${page.slug}.${ext} → public/pages/`
  }
  return `Baixado: ${prefix}-${page.slug}.mdx → src/content/pages/`
}
