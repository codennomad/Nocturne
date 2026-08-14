import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent } from 'react'
import { Plus, Move, Trash2, RotateCw, Palette, Maximize2 } from 'lucide-react'
import { type BoardNote, useBoard, addNote, updateNote, removeNote, maxZ, getAuthor, setAuthor } from '../lib/board'
import { newId } from '../lib/userPages'

/* ────────────────────────────────────────────────────────────────────────────
   Sticky notes you pin anywhere and drag freely; they stay exactly where dropped.

   variant="overlay" (default): a transparent layer that fills its relative parent
   — used over a whole page so notes can sit anywhere, not just inside a frame.
   The add button floats fixed in the corner.
   variant="surface": a visible board panel (kept for standalone boards).
   ──────────────────────────────────────────────────────────────────────────── */

/** Muted, sketchbook-friendly sticky colours. `key` is stored on the note. */
const PALETTE: { key: string; bg: string; text: string }[] = [
  { key: 'paper', bg: '#e9e4d9', text: '#1b1b1d' },
  { key: 'amber', bg: '#e7d39e', text: '#2c2410' },
  { key: 'blush', bg: '#e7c6c0', text: '#3a1c1a' },
  { key: 'sage', bg: '#ccd3c0', text: '#222a1b' },
  { key: 'sky', bg: '#c3d2dd', text: '#182832' },
  { key: 'red', bg: '#d8463f', text: '#fdeceb' },
  { key: 'ink', bg: '#1b1b1f', text: '#e9e6df' },
]
const palOf = (k: string) => PALETTE.find((p) => p.key === k) ?? PALETTE[0]

export default function StickyBoard({
  surface,
  variant = 'overlay',
  label,
}: {
  surface: string
  variant?: 'overlay' | 'surface'
  label?: string
}) {
  const notes = useBoard(surface)
  const boardRef = useRef<HTMLDivElement>(null)
  const overlay = variant === 'overlay'

  const [drag, setDrag] = useState<{ id: string; x: number; y: number } | null>(null)
  const [reszW, setReszW] = useState<{ id: string; w: number } | null>(null)
  const [picker, setPicker] = useState<string | null>(null)
  const [author, setAuthorState] = useState(getAuthor())
  const [naming, setNaming] = useState(false) // name prompt before the first note
  const [nameDraft, setNameDraft] = useState('')
  const press = useRef<{ id: string; sx: number; sy: number; bx: number; by: number; cx: number; cy: number; moved: boolean } | null>(null)
  const resz = useRef<{ id: string; sx: number; sw: number; cw: number } | null>(null)

  const onMove = useCallback((e: PointerEvent) => {
    const p = press.current
    if (p) {
      const dx = e.clientX - p.sx
      const dy = e.clientY - p.sy
      if (!p.moved && Math.hypot(dx, dy) < 4) return
      p.moved = true
      const b = boardRef.current?.getBoundingClientRect()
      let x = Math.max(0, p.bx + dx)
      let y = Math.max(0, p.by + dy)
      if (b) x = Math.min(x, b.width - 50)
      p.cx = x
      p.cy = y
      setDrag({ id: p.id, x, y })
      return
    }
    const r = resz.current
    if (r) {
      r.cw = Math.max(120, Math.min(380, r.sw + (e.clientX - r.sx)))
      setReszW({ id: r.id, w: r.cw })
    }
  }, [])

  const onUp = useCallback(() => {
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerup', onUp)
    const p = press.current
    if (p) {
      if (p.moved) updateNote(surface, p.id, { x: p.cx, y: p.cy })
      press.current = null
      setDrag(null)
    }
    const r = resz.current
    if (r) {
      updateNote(surface, r.id, { width: r.cw })
      resz.current = null
      setReszW(null)
    }
  }, [onMove, surface])

  useEffect(() => {
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
  }, [onMove, onUp])

  const bringToFront = (n: BoardNote) => updateNote(surface, n.id, { z: maxZ(surface) + 1 })

  const startDrag = useCallback(
    (e: RPointerEvent, n: BoardNote) => {
      e.preventDefault()
      bringToFront(n)
      press.current = { id: n.id, sx: e.clientX, sy: e.clientY, bx: n.x, by: n.y, cx: n.x, cy: n.y, moved: false }
      window.addEventListener('pointermove', onMove)
      window.addEventListener('pointerup', onUp)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [onMove, onUp],
  )

  const startResize = useCallback(
    (e: RPointerEvent, n: BoardNote) => {
      e.preventDefault()
      e.stopPropagation()
      bringToFront(n)
      resz.current = { id: n.id, sx: e.clientX, sw: n.width, cw: n.width }
      window.addEventListener('pointermove', onMove)
      window.addEventListener('pointerup', onUp)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [onMove, onUp],
  )

  const add = (who: string) => {
    const b = boardRef.current?.getBoundingClientRect()
    const count = notes.length
    // drop the new note near the top of what's currently on screen
    const visibleTop = b ? Math.max(20, -b.top + 90) : 40
    const x = Math.max(16, Math.min((b?.width ?? 600) - 230, 28 + (count % 5) * 26))
    addNote(surface, {
      id: newId(),
      x,
      y: overlay ? visibleTop + (count % 5) * 18 : 32 + (count % 6) * 24,
      text: '',
      tone: 'paper',
      rotate: [-3, -1, 2, 4, -2, 3][count % 6],
      width: 200,
      z: maxZ(surface) + 1,
      author: who,
    })
  }

  // need a name on the post-it; ask once, then reuse it
  const requestAdd = () => {
    if (author.trim()) add(author.trim())
    else {
      setNameDraft('')
      setNaming(true)
    }
  }
  const confirmName = () => {
    const name = nameDraft.trim()
    if (!name) return
    setAuthor(name)
    setAuthorState(name)
    setNaming(false)
    add(name)
  }

  const minHeight = useMemo(() => {
    if (overlay) return undefined
    const bottom = notes.reduce((m, n) => Math.max(m, (drag?.id === n.id ? drag.y : n.y) + 220), 0)
    return Math.max(520, bottom)
  }, [notes, drag, overlay])

  const autoGrow = (el: HTMLTextAreaElement) => {
    el.style.height = 'auto'
    el.style.height = el.scrollHeight + 'px'
  }

  const noteEls = notes.map((n) => {
    const pos = drag?.id === n.id ? drag : { x: n.x, y: n.y }
    const width = reszW?.id === n.id ? reszW.w : n.width
    const dragging = drag?.id === n.id
    const pal = palOf(n.tone)
    return (
      <div
        key={n.id}
        className={`postit absolute ${overlay ? 'pointer-events-auto' : ''} ${dragging ? 'shadow-[0_26px_50px_-18px_rgba(0,0,0,0.9)]' : 'transition-shadow'}`}
        style={{
          left: pos.x,
          top: pos.y,
          width,
          backgroundColor: pal.bg,
          color: pal.text,
          transform: `rotate(${n.rotate}deg) ${dragging ? 'scale(1.03)' : ''}`,
          zIndex: n.z,
        }}
      >
        <div className="mb-1 flex items-center justify-between gap-1">
          <span
            onPointerDown={(e) => startDrag(e, n)}
            className="cursor-grab opacity-45 transition-opacity hover:opacity-90 active:cursor-grabbing"
            style={{ touchAction: 'none' }}
            title="arrastar"
          >
            <Move size={13} />
          </span>
          <span className="flex items-center gap-1.5">
            <button onClick={() => setPicker(picker === n.id ? null : n.id)} title="cor" className="opacity-50 transition-opacity hover:opacity-100">
              <Palette size={12} />
            </button>
            <button onClick={() => updateNote(surface, n.id, { rotate: n.rotate >= 6 ? -6 : n.rotate + 3 })} title="girar" className="opacity-50 transition-opacity hover:opacity-100">
              <RotateCw size={12} />
            </button>
            <button onClick={() => removeNote(surface, n.id)} title="apagar" className="opacity-50 transition-opacity hover:opacity-100">
              <Trash2 size={12} />
            </button>
          </span>
        </div>

        {picker === n.id && (
          <div className="mb-2 flex flex-wrap gap-1.5">
            {PALETTE.map((c) => (
              <button
                key={c.key}
                onClick={() => {
                  updateNote(surface, n.id, { tone: c.key })
                  setPicker(null)
                }}
                title={c.key}
                className={`h-5 w-5 rounded-full ring-1 transition-transform hover:scale-110 ${n.tone === c.key ? 'ring-2 ring-current' : 'ring-black/25'}`}
                style={{ backgroundColor: c.bg }}
              />
            ))}
          </div>
        )}

        <textarea
          defaultValue={n.text}
          onBlur={(e) => updateNote(surface, n.id, { text: e.target.value })}
          onInput={(e) => autoGrow(e.currentTarget)}
          onPointerDown={(e) => e.stopPropagation()}
          ref={(el) => {
            if (el) autoGrow(el)
          }}
          rows={2}
          placeholder="escreva…"
          className="t-scrawl w-full resize-none overflow-hidden border-none bg-transparent text-lg leading-snug text-inherit outline-none placeholder:text-black/30"
        />

        {n.author && (
          <p className="t-hand mt-1 pr-3 text-right text-base leading-none opacity-65" title={`assinado por ${n.author}`}>
            — {n.author}
          </p>
        )}

        <span
          onPointerDown={(e) => startResize(e, n)}
          className="absolute -bottom-1 -right-1 cursor-nwse-resize opacity-40 hover:opacity-90"
          style={{ touchAction: 'none' }}
          title="redimensionar"
        >
          <Maximize2 size={12} />
        </span>
      </div>
    )
  })

  const nameModal = naming && (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-void/80 px-5 backdrop-blur-sm" onClick={() => setNaming(false)}>
      <div className="torn w-full max-w-sm p-6" onClick={(e) => e.stopPropagation()}>
        <span className="t-type text-[0.6rem] uppercase tracking-[0.3em] text-blood">assine o bilhete</span>
        <h3 className="t-stamp mt-2 text-3xl text-ink">QUEM É VOCÊ?</h3>
        <p className="t-hand mt-1 text-xl text-ink-faint">seu nome vai aparecer embaixo do post-it.</p>
        <input
          autoFocus
          value={nameDraft}
          onChange={(e) => setNameDraft(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && confirmName()}
          placeholder="seu nome"
          className="field mt-4"
        />
        <div className="mt-4 flex gap-3">
          <button onClick={confirmName} className="btn-ink">assinar e colar</button>
          <button onClick={() => setNaming(false)} className="t-type text-[0.7rem] uppercase tracking-[0.2em] text-ink-faint hover:text-blood">
            cancelar
          </button>
        </div>
      </div>
    </div>
  )

  if (overlay) {
    return (
      <>
        {/* transparent layer over the whole page; only the notes capture pointers */}
        <div ref={boardRef} className="pointer-events-none absolute inset-0 z-30" aria-hidden={notes.length === 0}>
          {noteEls}
        </div>
        {/* floating control */}
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-1.5">
          {author && (
            <button
              onClick={() => {
                setNameDraft(author)
                setNaming(true)
              }}
              className="t-hand text-lg text-ink-faint hover:text-ink"
              title="trocar nome"
            >
              assinando: {author}
            </button>
          )}
          <button
            onClick={requestAdd}
            className="t-type inline-flex items-center gap-2 border border-blood bg-void/90 px-4 py-2.5 text-[0.7rem] uppercase tracking-[0.18em] text-blood shadow-[0_10px_30px_-10px_rgba(0,0,0,0.9)] backdrop-blur transition-colors hover:bg-blood hover:text-void"
            title="colar um post-it nesta página"
          >
            <Plus size={14} /> post-it
          </button>
        </div>
        {nameModal}
      </>
    )
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <span className="t-hand text-2xl text-ink-faint">{label ?? 'mural'}</span>
        <button onClick={requestAdd} className="btn-ink inline-flex items-center gap-2">
          <Plus size={14} /> post-it
        </button>
      </div>
      <div ref={boardRef} className="board-surface relative w-full" style={{ minHeight }}>
        {notes.length === 0 && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 text-ink-faint">
            <span className="t-hand text-3xl">quadro vazio</span>
          </div>
        )}
        {noteEls}
      </div>
      {nameModal}
    </div>
  )
}
