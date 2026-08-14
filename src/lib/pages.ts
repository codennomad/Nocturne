import type { ComponentType } from 'react'

/* ────────────────────────────────────────────────────────────────────────────
   The sketchbook's content model.

   Every page is a single .mdx file in src/content/pages/ with YAML frontmatter.
   To add a page: drop in a new .mdx file — the layout, archive, routing, tag
   indexes and related-page links all pick it up automatically. No code edits.
   ──────────────────────────────────────────────────────────────────────────── */

export type PageKind = 'writing' | 'study' | 'mixed'

export interface PageFrontmatter {
  title: string
  date: string // ISO — YYYY-MM-DD
  mood: string
  tags: string[]
  kind: PageKind
  number: number
  /** doodle key rendered as a small symbol — see Doodle.tsx */
  symbol?: string
  excerpt?: string
  notes?: string[]
  /** slugs of related pages */
  related?: string[]
  /** optional caption for the hero sketch placeholder */
  plate?: string
  /** 'reading' (narrow prose, default) or 'wide' (for full-page image scans) */
  layout?: 'reading' | 'wide'
}

export interface SketchPage extends PageFrontmatter {
  slug: string
  Body: ComponentType<Record<string, unknown>>
}

/* Pull every .mdx page in eagerly. Each module exposes `default` (the compiled
   MDX component) and `frontmatter` (from remark-mdx-frontmatter). */
const modules = import.meta.glob<{
  default: ComponentType<Record<string, unknown>>
  frontmatter: PageFrontmatter
}>('../content/pages/*.mdx', { eager: true })

function slugFromPath(path: string): string {
  const file = path.split('/').pop() ?? path
  // 001-first-light.mdx → first-light
  return file.replace(/\.mdx$/, '').replace(/^\d+[-_]/, '')
}

export const pages: SketchPage[] = Object.entries(modules)
  .map(([path, mod]) => {
    const fm = mod.frontmatter ?? ({} as PageFrontmatter)
    return {
      ...fm,
      tags: fm.tags ?? [],
      notes: fm.notes ?? [],
      related: fm.related ?? [],
      slug: slugFromPath(path),
      Body: mod.default,
    } as SketchPage
  })
  .sort((a, b) => (a.number ?? 0) - (b.number ?? 0))

export function getPage(slug: string): SketchPage | undefined {
  return pages.find((p) => p.slug === slug)
}

export function relatedPages(page: SketchPage): SketchPage[] {
  const explicit = (page.related ?? [])
    .map((s) => getPage(s))
    .filter((p): p is SketchPage => Boolean(p))
  if (explicit.length) return explicit
  // fall back to pages that share a tag
  return pages
    .filter((p) => p.slug !== page.slug && p.tags.some((t) => page.tags.includes(t)))
    .slice(0, 3)
}

export function pagesByKind(kind: PageKind): SketchPage[] {
  return pages.filter((p) => p.kind === kind)
}

export interface Tally {
  name: string
  count: number
}

export const allTags: Tally[] = tally(pages.flatMap((p) => p.tags))
export const allMoods: Tally[] = tally(pages.map((p) => p.mood).filter(Boolean))

export function pagesWithTag(tag: string): SketchPage[] {
  return pages.filter((p) => p.tags.includes(tag))
}
export function pagesWithMood(mood: string): SketchPage[] {
  return pages.filter((p) => p.mood === mood)
}

function tally(items: string[]): Tally[] {
  const map = new Map<string, number>()
  for (const item of items) map.set(item, (map.get(item) ?? 0) + 1)
  return [...map.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}

/** Human date: 04 JAN 2026 */
export function formatDate(iso: string): string {
  const d = new Date(iso + 'T00:00:00')
  if (Number.isNaN(d.getTime())) return iso
  const day = String(d.getDate()).padStart(2, '0')
  const month = d.toLocaleString('en', { month: 'short' }).toUpperCase()
  return `${day} ${month} ${d.getFullYear()}`
}
