import { useSyncExternalStore } from 'react'
import { newId } from './userPages'

/* ────────────────────────────────────────────────────────────────────────────
   The roadmap — a hand-drawn trail of life & relationship milestones (você,
   Yumi, Nana): what's already been lived and what's still ahead. Persisted to
   localStorage. Editing is owner-only (gated by auth in the page); reading open.
   ──────────────────────────────────────────────────────────────────────────── */

export type MilestoneState = 'done' | 'now' | 'future'

export interface Milestone {
  id: string
  title: string
  text: string
  state: MilestoneState
}

const KEY = 'nocturne.roadmap.v1'
const SEED_FLAG = 'nocturne.roadmap.seeded'

let cache: Milestone[] | null = null
const listeners = new Set<() => void>()

function read(): Milestone[] {
  if (cache) return cache
  try {
    cache = JSON.parse(localStorage.getItem(KEY) ?? '[]') as Milestone[]
  } catch {
    cache = []
  }
  return cache
}
function commit(next: Milestone[]) {
  cache = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l())
}
function subscribe(l: () => void) {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useRoadmap(): Milestone[] {
  return useSyncExternalStore(subscribe, read, read)
}

export function addMilestone(): string {
  const m: Milestone = { id: newId(), title: 'novo marco', text: '', state: 'future' }
  commit([...read(), m])
  return m.id
}
export function updateMilestone(id: string, patch: Partial<Milestone>) {
  commit(read().map((m) => (m.id === id ? { ...m, ...patch } : m)))
}
export function removeMilestone(id: string) {
  commit(read().filter((m) => m.id !== id))
}
/** Move a milestone up (-1) or down (+1) the trail. */
export function moveMilestone(id: string, dir: -1 | 1) {
  const list = read().slice()
  const i = list.findIndex((m) => m.id === id)
  const j = i + dir
  if (i < 0 || j < 0 || j >= list.length) return
  ;[list[i], list[j]] = [list[j], list[i]]
  commit(list)
}

export function seedRoadmap(): void {
  try {
    if (localStorage.getItem(SEED_FLAG) === '1') return
    localStorage.setItem(SEED_FLAG, '1')
  } catch {
    return
  }
  if (read().length) return
  const seeds: Milestone[] = [
    { id: newId(), title: 'O primeiro café dos três', text: 'onde a gente começou a virar "a gente".', state: 'done' },
    { id: newId(), title: 'A promessa no volante', text: 'cuidar de longe, torcer por você e continuar aqui.', state: 'done' },
    { id: newId(), title: 'Um espaço só nosso', text: 'construir um canto que seja dos três.', state: 'now' },
    { id: newId(), title: 'Viajar juntos', text: 'ver lugares novos com as pessoas certas.', state: 'future' },
    { id: newId(), title: 'Envelhecer rindo', text: 'chegar longe sem soltar a mão.', state: 'future' },
  ]
  commit(seeds)
}
