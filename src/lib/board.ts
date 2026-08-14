import { useSyncExternalStore } from 'react'

/* ────────────────────────────────────────────────────────────────────────────
   Sticky-note layer. Notes are pinned freely (pixel x/y) on whatever surface
   they belong to — keyed by an arbitrary string (e.g. `page:<id>`). They persist
   to localStorage and stay exactly where dropped.
   ──────────────────────────────────────────────────────────────────────────── */

export interface BoardNote {
  id: string
  x: number // px from the surface's top-left
  y: number
  text: string
  tone: string // palette key — see PALETTE in StickyBoard
  rotate: number
  width: number
  z: number
  author?: string // signed by whoever pinned it
}

const AUTHOR_KEY = 'nocturne.author'
export function getAuthor(): string {
  try {
    return localStorage.getItem(AUTHOR_KEY) ?? ''
  } catch {
    return ''
  }
}
export function setAuthor(name: string): void {
  try {
    localStorage.setItem(AUTHOR_KEY, name)
  } catch {
    /* ignore */
  }
}

type Data = Record<string, BoardNote[]>
const KEY = 'nocturne.board.v1'

let cache: Data | null = null
const listeners = new Set<() => void>()

function read(): Data {
  if (cache) return cache
  try {
    cache = (JSON.parse(localStorage.getItem(KEY) ?? '{}') as Data) || {}
  } catch {
    cache = {}
  }
  return cache
}

function commit(next: Data) {
  cache = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* storage full — keep in-memory */
  }
  listeners.forEach((l) => l())
}

function subscribe(l: () => void): () => void {
  listeners.add(l)
  return () => listeners.delete(l)
}

/** Reactive list of notes for a surface key. */
export function useBoard(key: string): BoardNote[] {
  const all = useSyncExternalStore(subscribe, read, read)
  return all[key] ?? []
}

export function addNote(key: string, note: BoardNote): void {
  const d = read()
  commit({ ...d, [key]: [...(d[key] ?? []), note] })
}

export function updateNote(key: string, id: string, patch: Partial<BoardNote>): void {
  const d = read()
  commit({ ...d, [key]: (d[key] ?? []).map((n) => (n.id === id ? { ...n, ...patch } : n)) })
}

export function removeNote(key: string, id: string): void {
  const d = read()
  commit({ ...d, [key]: (d[key] ?? []).filter((n) => n.id !== id) })
}

export function maxZ(key: string): number {
  return (read()[key] ?? []).reduce((m, n) => Math.max(m, n.z), 0)
}
