import type { UserPage } from './userPages'

/* ────────────────────────────────────────────────────────────────────────────
   Optional remote backend. When VITE_API_URL is set at build time, the app
   publishes & syncs user pages through the Nocturne API instead of localStorage.
   Writes carry a bearer token (stored locally, set by the author in the Studio).
   ──────────────────────────────────────────────────────────────────────────── */

const BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '')
export const apiEnabled = Boolean(BASE)

const TOKEN_KEY = 'nocturne.token'
export function getToken(): string {
  try {
    return localStorage.getItem(TOKEN_KEY) ?? ''
  } catch {
    return ''
  }
}
export function setToken(t: string): void {
  localStorage.setItem(TOKEN_KEY, t)
}

export class ApiAuthError extends Error {
  constructor() {
    super('unauthorized')
    this.name = 'ApiAuthError'
  }
}

function authHeaders(): Record<string, string> {
  const t = getToken()
  return t ? { Authorization: `Bearer ${t}` } : {}
}

/** Server stores images as /uploads/… — make them absolute for the browser. */
function absolutize(p: UserPage): UserPage {
  return p.image?.startsWith('/uploads/') ? { ...p, image: `${BASE}${p.image}` } : p
}
/** …and strip the host back off before sending, so the DB stays portable. */
function relativize(p: UserPage): UserPage {
  return BASE && p.image?.startsWith(`${BASE}/uploads/`)
    ? { ...p, image: p.image.slice(BASE.length) }
    : p
}

export async function apiList(): Promise<UserPage[]> {
  const r = await fetch(`${BASE}/api/pages`)
  if (!r.ok) throw new Error('list failed')
  const { pages } = (await r.json()) as { pages: UserPage[] }
  return pages.map(absolutize)
}

export async function apiUpsert(page: UserPage): Promise<UserPage> {
  const r = await fetch(`${BASE}/api/pages/${page.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(relativize(page)),
  })
  if (r.status === 401) throw new ApiAuthError()
  if (!r.ok) throw new Error('save failed')
  const { page: saved } = (await r.json()) as { page: UserPage }
  return absolutize(saved)
}

export async function apiDelete(id: string): Promise<void> {
  const r = await fetch(`${BASE}/api/pages/${id}`, { method: 'DELETE', headers: authHeaders() })
  if (r.status === 401) throw new ApiAuthError()
  if (!r.ok && r.status !== 404) throw new Error('delete failed')
}
