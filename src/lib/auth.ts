import { useSyncExternalStore } from 'react'

/* ────────────────────────────────────────────────────────────────────────────
   Local password gate. Protects page editing (create / edit / delete) — reading
   and sticky-notes stay open to everyone. The password is never stored; only a
   PBKDF2-SHA256 hash (210k iterations) + salt live in localStorage, matching the
   crypto approach used across this workspace.
   ──────────────────────────────────────────────────────────────────────────── */

const AUTH_KEY = 'nocturne.auth'
const UNLOCK_KEY = 'nocturne.unlocked'
const ITERATIONS = 210_000

let authed = readUnlocked()
const listeners = new Set<() => void>()

function readUnlocked(): boolean {
  try {
    return localStorage.getItem(UNLOCK_KEY) === '1'
  } catch {
    return false
  }
}
function notify() {
  listeners.forEach((l) => l())
}
function subscribe(l: () => void) {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useAuth(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => authed,
    () => authed,
  )
}
export function isAuthed(): boolean {
  return authed
}
export function hasPassword(): boolean {
  try {
    return Boolean(localStorage.getItem(AUTH_KEY))
  } catch {
    return false
  }
}

function toHex(buf: ArrayBuffer): string {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}
function fromHex(hex: string): Uint8Array {
  return Uint8Array.from(hex.match(/.{2}/g)?.map((h) => parseInt(h, 16)) ?? [])
}

async function derive(password: string, salt: Uint8Array): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: salt as BufferSource, iterations: ITERATIONS, hash: 'SHA-256' },
    key,
    256,
  )
  return toHex(bits)
}

function unlock() {
  authed = true
  try {
    localStorage.setItem(UNLOCK_KEY, '1')
  } catch {
    /* ignore */
  }
  notify()
}

export function logout() {
  authed = false
  try {
    localStorage.removeItem(UNLOCK_KEY)
  } catch {
    /* ignore */
  }
  notify()
}

/** First-time setup: choose the password that unlocks editing. */
export async function setPassword(password: string): Promise<void> {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const hash = await derive(password, salt)
  localStorage.setItem(AUTH_KEY, JSON.stringify({ salt: toHex(salt.buffer), hash, iterations: ITERATIONS }))
  unlock()
}

/** Returns true and unlocks on the right password. */
export async function login(password: string): Promise<boolean> {
  const raw = localStorage.getItem(AUTH_KEY)
  if (!raw) return false
  const { salt, hash } = JSON.parse(raw) as { salt: string; hash: string }
  const got = await derive(password, fromHex(salt))
  if (got === hash) {
    unlock()
    return true
  }
  return false
}
