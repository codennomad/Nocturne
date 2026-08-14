import { useSyncExternalStore, useMemo } from 'react'
import { pages as mdxPages, type PageKind } from './pages'
import { apiEnabled, apiList, apiUpsert, apiDelete } from './api'

/* ────────────────────────────────────────────────────────────────────────────
   User-authored pages — created in the browser via the Studio editor.
   Stored in localStorage so the sketchbook is local-first and private to this
   device. Images are downscaled to keep within the storage budget. MDX pages
   (from src/content/pages) and these user pages are merged everywhere through
   useAllEntries().
   ──────────────────────────────────────────────────────────────────────────── */

export interface Postit {
  id: string
  x: number // 0–100, percent of the image box
  y: number
  text: string
  tone: 'paper' | 'red' | 'dark'
  rotate: number
  width: number // px
}

export interface UserPage {
  id: string
  slug: string
  title: string
  date: string // YYYY-MM-DD
  mood: string
  tags: string[]
  kind: PageKind
  number: number
  symbol?: string
  excerpt?: string
  text?: string // optional written body
  notes?: string[] // margin notes
  image?: string // data URL
  imageRatio?: number // width / height, to reserve layout space
  postits: Postit[]
  createdAt: number
  updatedAt: number
}

const KEY = 'nocturne.pages.v1'
let cache: UserPage[] | null = null
let ready = !apiEnabled // local mode is ready immediately; remote loads first
let remoteStarted = false
const listeners = new Set<() => void>()

function notify() {
  listeners.forEach((l) => l())
}

function read(): UserPage[] {
  if (cache) return cache
  if (apiEnabled) {
    cache = [] // filled asynchronously by ensureRemote()
    return cache
  }
  try {
    cache = JSON.parse(localStorage.getItem(KEY) ?? '[]') as UserPage[]
  } catch {
    cache = []
  }
  return cache
}

function commit(list: UserPage[]) {
  cache = list
  if (!apiEnabled) localStorage.setItem(KEY, JSON.stringify(list)) // may throw QuotaExceededError
  notify()
}

/** In remote mode, pull the published pages once on first use. */
function ensureRemote() {
  if (!apiEnabled || remoteStarted) return
  remoteStarted = true
  apiList()
    .then((pages) => {
      cache = pages
    })
    .catch(() => {
      /* offline — leave whatever cache we have */
    })
    .finally(() => {
      ready = true
      notify()
    })
}

function subscribe(l: () => void): () => void {
  listeners.add(l)
  ensureRemote()
  return () => listeners.delete(l)
}

export function getUserPages(): UserPage[] {
  return read()
}

export function getUserPage(idOrSlug: string): UserPage | undefined {
  return read().find((p) => p.id === idOrSlug || p.slug === idOrSlug)
}

/** Reactive list of user pages (merged feed lives in useAllEntries). */
export function useUserPages(): UserPage[] {
  return useSyncExternalStore(subscribe, getUserPages, getUserPages)
}

/** False only while a remote backend is still loading its first page list. */
export function useUserPagesReady(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => ready,
    () => true,
  )
}

/** Create or update a page — to the API in remote mode, else localStorage.
    Returns the stored page (image may become a hosted URL). Throws on failure. */
export async function persistPage(page: UserPage): Promise<UserPage> {
  if (apiEnabled) {
    const saved = await apiUpsert(page)
    const rest = read().filter((p) => p.id !== page.id && p.id !== saved.id)
    commit([...rest, saved])
    return saved
  }
  const list = read().slice()
  const i = list.findIndex((p) => p.id === page.id)
  if (i >= 0) list[i] = page
  else list.push(page)
  commit(list) // may throw QuotaExceededError
  return page
}

export async function removePage(id: string): Promise<void> {
  if (apiEnabled) await apiDelete(id)
  commit(read().filter((p) => p.id !== id))
}

/* The real diary scans ship as editable Studio pages (not MDX), so they can be
   edited and have post-its dragged onto them. Each seed is added at most once
   ever (tracked by id), so new diary pages appear on the next load without
   re-adding ones the user deleted, and without overwriting their edits. */
const SEEDED_IDS_KEY = 'nocturne.seededIds'

function diarySeeds(now: number): UserPage[] {
  const base = { kind: 'mixed' as const, postits: [], createdAt: now, updatedAt: now }
  return [
    {
      ...base,
      id: 'seed-chuva',
      slug: 'chuva-cafe-e-no',
      title: 'Chuva, Café & Nó',
      date: '2026-06-13',
      mood: 'embaralhado',
      tags: ['yumi', 'nana', 'cafe', 'diario'],
      number: 10,
      symbol: 'ink',
      excerpt: '5 da manhã na chuva, café, shopping, futebol na casa da vovó — e um desabafo torto no fim.',
      image: '/pages/2026-06-13.png',
    },
    {
      ...base,
      id: 'seed-monster',
      slug: 'monster-volante-promessa',
      title: 'Monster, Volante & Promessa',
      date: '2026-06-14',
      mood: 'grato',
      tags: ['yumi', 'nana', 'amor', 'diario'],
      number: 9,
      symbol: 'heart',
      excerpt: 'Acordei tarde, pedi desculpa, dirigi com a Yumi e prometi um amor que cuida de longe.',
      image: '/pages/2026-06-14.png',
    },
    {
      ...base,
      id: 'seed-18',
      slug: 'o-colar-dela',
      title: 'O colar dela amarrado no meu pulso',
      date: '2026-06-18',
      mood: 'grato',
      tags: ['yumi', 'nana', 'faculdade', 'pokemon', 'autismo', 'diario'],
      number: 11,
      symbol: 'heart',
      excerpt: 'Banho, exame da Yumi, faculdade, cartas e o Dia do Autismo — mais um dia vivido, mais laços que ficam.',
      image: '/pages/2026-06-18.png',
    },
    {
      ...base,
      id: 'seed-19',
      slug: 'olhos-que-brilham',
      title: 'Olhos que brilham mais que o céu',
      date: '2026-06-19',
      mood: 'feliz',
      tags: ['yumi', 'nana', 'pokemon', 'kfc', 'walking-dead', 'diario'],
      number: 12,
      symbol: 'eye',
      excerpt: 'Trabalho, cartas, KFC e The Walking Dead na casa da Yumi. A gente se encontra, se cuida, se escolhe — sempre.',
      image: '/pages/2026-06-19.png',
    },
    {
      ...base,
      id: 'seed-20',
      slug: 'maos-tremendo-de-emocao',
      title: 'As mãos tremendo de emoção',
      date: '2026-06-20',
      mood: 'emocionado',
      tags: ['yumi', 'nana', 'tcg', 'yugioh', 'elden-ring', 'diario'],
      number: 13,
      symbol: 'bolt',
      excerpt: 'Elden Ring, cartas no MR TCG, McDonald’s e sinuca — um dia cheio de emoções, risadas e conquistas.',
      image: '/pages/2026-06-20.png',
    },
  ]
}

export function seedDiaryPages(): void {
  if (apiEnabled) return
  let done: string[]
  try {
    done = JSON.parse(localStorage.getItem(SEEDED_IDS_KEY) ?? '[]') as string[]
  } catch {
    return
  }
  const now = Date.now()
  const seeds = diarySeeds(now)
  const existing = read()
  const toAdd = seeds.filter((s) => !done.includes(s.id) && !existing.some((p) => p.id === s.id))
  if (toAdd.length) commit([...existing, ...toAdd])
  try {
    localStorage.setItem(SEEDED_IDS_KEY, JSON.stringify([...new Set([...done, ...seeds.map((s) => s.id)])]))
  } catch {
    /* ignore */
  }
}

// ── identity helpers ─────────────────────────────────────────────────────────

export function newId(): string {
  return 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
}

export function makeSlug(title: string, taken: string[]): string {
  const base =
    title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'pagina'
  let slug = base
  let n = 2
  while (taken.includes(slug)) slug = `${base}-${n++}`
  return slug
}

/** Slugs already in use (MDX + other user pages), excluding the page itself. */
export function takenSlugs(exceptId?: string): string[] {
  return [
    ...mdxPages.map((p) => p.slug),
    ...read()
      .filter((p) => p.id !== exceptId)
      .map((p) => p.slug),
  ]
}

export function nextNumber(): number {
  const nums = [...mdxPages.map((p) => p.number), ...read().map((p) => p.number)]
  return (nums.length ? Math.max(...nums) : 0) + 1
}

// ── image ingest (downscale + compress to fit localStorage) ──────────────────

export async function fileToImage(
  file: File,
  maxEdge = 1600,
  quality = 0.85,
): Promise<{ dataUrl: string; ratio: number }> {
  const original = await new Promise<string>((res, rej) => {
    const fr = new FileReader()
    fr.onload = () => res(fr.result as string)
    fr.onerror = () => rej(new Error('read failed'))
    fr.readAsDataURL(file)
  })
  const img = await new Promise<HTMLImageElement>((res, rej) => {
    const im = new Image()
    im.onload = () => res(im)
    im.onerror = () => rej(new Error('decode failed'))
    im.src = original
  })

  const scale = Math.min(1, maxEdge / Math.max(img.width, img.height))
  const w = Math.round(img.width * scale)
  const h = Math.round(img.height * scale)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) return { dataUrl: original, ratio: img.width / img.height }
  // dark paper behind any transparency, then draw
  ctx.fillStyle = '#0b0b0c'
  ctx.fillRect(0, 0, w, h)
  ctx.drawImage(img, 0, 0, w, h)
  const dataUrl = canvas.toDataURL('image/jpeg', quality)
  return { dataUrl, ratio: w / h }
}

// ── combined feed (MDX + user) ───────────────────────────────────────────────

export interface EntryMeta {
  source: 'mdx' | 'user'
  id?: string
  slug: string
  title: string
  date: string
  mood: string
  tags: string[]
  kind: PageKind
  number: number
  symbol?: string
  excerpt?: string
}

function toEntry(p: UserPage): EntryMeta {
  return {
    source: 'user',
    id: p.id,
    slug: p.slug,
    title: p.title,
    date: p.date,
    mood: p.mood,
    tags: p.tags,
    kind: p.kind,
    number: p.number,
    symbol: p.symbol,
    excerpt: p.excerpt,
  }
}

const mdxEntries: EntryMeta[] = mdxPages.map((p) => ({
  source: 'mdx',
  slug: p.slug,
  title: p.title,
  date: p.date,
  mood: p.mood,
  tags: p.tags,
  kind: p.kind,
  number: p.number,
  symbol: p.symbol,
  excerpt: p.excerpt,
}))

/** All pages — built-in MDX + user-created — newest first. Reactive. */
export function useAllEntries(): EntryMeta[] {
  const user = useUserPages()
  return useMemo(
    () =>
      [...mdxEntries, ...user.map(toEntry)].sort(
        (a, b) => b.date.localeCompare(a.date) || b.number - a.number,
      ),
    [user],
  )
}
