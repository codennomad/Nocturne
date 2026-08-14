import { useEffect, useState, createContext, useContext, type ReactNode } from 'react'
import type { MDXComponents } from 'mdx/types'
import Doodle from './Doodle'

/* ────────────────────────────────────────────────────────────────────────────
   How an MDX sketchbook page renders.
   - Base elements (h2, p, blockquote…) get the notebook typography.
   - Custom components below can be used directly inside any .mdx page with no
     import:
       <Plate src/>        a real image inside a taped frame (click to zoom)
       <Pinboard src>…     a framed image you can stick <Postit>/<Pin>/<Tape> onto
       <Postit x= y=>      a sticky note — anywhere on a board, or inline
       <SideNote/> <Sticky/> <Stamp/> <Hatch/> <Mark/>
   ──────────────────────────────────────────────────────────────────────────── */

/* true when rendered inside a <Pinboard>, so notes/pins position absolutely. */
const BoardContext = createContext(false)

/** Fullscreen viewer for a scanned page — opened by clicking a framed image. */
function Lightbox({ src, alt, onClose }: { src: string; alt: string; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-[200] flex cursor-zoom-out items-center justify-center bg-void/95 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-label={alt || 'sketchbook page'}
    >
      <img src={src} alt={alt} className="max-h-full max-w-full object-contain shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)]" />
      <span className="t-type absolute bottom-6 text-[0.62rem] uppercase tracking-[0.3em] text-ink-faint">
        click anywhere · esc to close
      </span>
    </div>
  )
}

/** The matted, taped frame itself (no <figure>) — shared by Plate & Pinboard.
    Falls back to a sketch placeholder if no src, or if the image fails to load. */
function FramedImage({
  src,
  label,
  ratio = '4 / 3',
  zoomable = true,
}: {
  src?: string
  label?: string
  ratio?: string
  zoomable?: boolean
}) {
  const [failed, setFailed] = useState(false)
  const [zoom, setZoom] = useState(false)
  const showImg = Boolean(src) && !failed

  return (
    <>
      {/* two strips of tape holding it to the page */}
      <span className="frame-tape absolute -top-3 left-[14%] z-10 h-7 w-16 -rotate-6" aria-hidden="true" />
      <span className="frame-tape absolute -top-3 right-[14%] z-10 h-7 w-16 rotate-[5deg]" aria-hidden="true" />

      <div className="relative border border-ink-faint/60 bg-paper-2 p-2 shadow-[0_26px_55px_-26px_rgba(0,0,0,0.9)]">
        <div className="relative overflow-hidden border border-ink-ghost/70 bg-void">
          {showImg ? (
            <img
              src={src}
              alt={label ?? 'sketchbook page'}
              loading="lazy"
              onError={() => setFailed(true)}
              onClick={zoomable ? () => setZoom(true) : undefined}
              className={`block w-full ${zoomable ? 'cursor-zoom-in' : ''}`}
            />
          ) : (
            <div className="dotgrid flex items-center justify-center" style={{ aspectRatio: ratio }}>
              <svg className="absolute inset-0 h-full w-full text-ink-ghost" preserveAspectRatio="none" aria-hidden="true">
                <line x1="0" y1="0" x2="100%" y2="100%" stroke="currentColor" strokeWidth="1" strokeDasharray="4 6" />
                <line x1="100%" y1="0" x2="0" y2="100%" stroke="currentColor" strokeWidth="1" strokeDasharray="4 6" />
              </svg>
              <span className="t-hand relative px-4 text-center text-2xl text-ink-faint">
                {src ? `couldn't load — ${label ?? 'image'}` : label ?? 'drop a scan here'}
              </span>
            </div>
          )}
        </div>
      </div>

      {zoom && showImg && src && <Lightbox src={src} alt={label ?? ''} onClose={() => setZoom(false)} />}
    </>
  )
}

/** A framed image (or placeholder) with a caption — the everyday way to drop a
    drawing or scan into a page. Click to view full-size. */
export function Plate({
  src,
  label,
  ratio = '4 / 3',
  tilt = 0,
  wide = false,
}: {
  src?: string
  label?: string
  ratio?: string
  tilt?: number
  wide?: boolean
}) {
  return (
    <figure
      className={`relative my-12 w-full ${wide ? 'max-w-4xl' : 'mx-auto max-w-2xl'}`}
      style={tilt ? { transform: `rotate(${tilt}deg)` } : undefined}
    >
      <FramedImage src={src} label={label} ratio={ratio} />
      {label && (
        <figcaption className="t-type mt-3 text-[0.65rem] uppercase tracking-[0.2em] text-ink-faint">
          plate — {label}
        </figcaption>
      )}
    </figure>
  )
}

/** A framed image you can scatter <Postit>, <Pin>, and <Tape> onto, placed with
    percentage x/y. Perfect for a full-page diary scan with notes stuck around it. */
export function Pinboard({
  src,
  caption,
  ratio = '3 / 4',
  tilt = 0,
  wide = false,
  children,
}: {
  src?: string
  caption?: string
  ratio?: string
  tilt?: number
  wide?: boolean
  children?: ReactNode
}) {
  return (
    <BoardContext.Provider value={true}>
      <figure
        className={`relative my-14 w-full ${wide ? 'max-w-4xl' : 'mx-auto max-w-2xl'}`}
        style={tilt ? { transform: `rotate(${tilt}deg)` } : undefined}
      >
        <div className="relative">
          <FramedImage src={src} label={caption} ratio={ratio} />
          {children}
        </div>
        {caption && <figcaption className="t-hand mt-3 text-xl text-ink-faint">{caption}</figcaption>}
      </figure>
    </BoardContext.Provider>
  )
}

/** A sticky note. Inside a <Pinboard> pass x/y (e.g. "70%") to pin it anywhere;
    elsewhere it just sits in the flow. */
export function Postit({
  children,
  x,
  y,
  rotate = -2,
  tone = 'paper',
  pin = true,
  width,
}: {
  children: ReactNode
  x?: string
  y?: string
  rotate?: number
  tone?: 'paper' | 'red' | 'dark'
  pin?: boolean
  width?: number
}) {
  const inBoard = useContext(BoardContext)
  const positioned = inBoard && x != null && y != null

  const tones: Record<string, string> = {
    paper: 'bg-[#e9e4d9] text-[#1b1b1d]',
    red: 'bg-[#e9e4d9] text-[#1b1b1d] ring-2 ring-blood',
    dark: 'bg-paper-3 text-ink ring-1 ring-ink-ghost/80',
  }

  return (
    <div
      className={`postit ${positioned ? 'absolute z-20' : 'my-6 inline-block align-top'} ${tones[tone]}`}
      style={{
        transform: `rotate(${rotate}deg)`,
        ...(positioned ? { left: x, top: y } : {}),
        width: width ? `${width}px` : undefined,
        maxWidth: positioned ? '42%' : '22rem',
      }}
    >
      {pin && <span className={`postit-pin ${tone === 'dark' ? 'bg-ink' : 'bg-blood'}`} aria-hidden="true" />}
      <p className="t-scrawl text-base leading-snug sm:text-lg">{children}</p>
    </div>
  )
}

/** A pushpin dot. Drop it on a <Pinboard> with x/y, or inline as a bullet mark. */
export function Pin({ x, y, tone = 'red' }: { x?: string; y?: string; tone?: 'red' | 'ink' }) {
  const inBoard = useContext(BoardContext)
  const positioned = inBoard && x != null && y != null
  return (
    <span
      aria-hidden="true"
      className={`${positioned ? 'absolute z-20' : 'inline-block'} h-4 w-4 rounded-full ${
        tone === 'red' ? 'bg-blood' : 'bg-ink'
      } shadow-[0_3px_6px_rgba(0,0,0,0.6)]`}
      style={positioned ? { left: x, top: y } : undefined}
    />
  )
}

/** A strip of washi tape. Place on a <Pinboard> with x/y, or inline. */
export function Tape({ x, y, rotate = -6, w = 72 }: { x?: string; y?: string; rotate?: number; w?: number }) {
  const inBoard = useContext(BoardContext)
  const positioned = inBoard && x != null && y != null
  return (
    <span
      aria-hidden="true"
      className={`frame-tape ${positioned ? 'absolute z-20' : 'inline-block'}`}
      style={{ width: w, height: 26, transform: `rotate(${rotate}deg)`, ...(positioned ? { left: x, top: y } : {}) }}
    />
  )
}

/** A handwritten margin annotation, pulled to the side on wide screens. */
export function SideNote({ children }: { children: ReactNode }) {
  return (
    <aside className="t-hand my-6 border-l-2 border-blood/60 pl-4 text-2xl leading-snug text-ink-soft lg:float-right lg:ml-8 lg:w-56 lg:text-xl">
      {children}
    </aside>
  )
}

/** A sticky note pressed onto the page. */
export function Sticky({ children, tilt = -2 }: { children: ReactNode; tilt?: number }) {
  return (
    <div
      className="my-8 inline-block max-w-sm bg-paper-3 p-5 shadow-[0_14px_30px_-16px_rgba(0,0,0,0.9)] ring-1 ring-ink-ghost/60"
      style={{ transform: `rotate(${tilt}deg)` }}
    >
      <p className="t-scrawl text-lg leading-relaxed text-ink">{children}</p>
    </div>
  )
}

/** A red rubber stamp. */
export function Stamp({ children }: { children: ReactNode }) {
  return <span className="stamp">{children}</span>
}

/** Pencil cross-hatching swatch — a small texture block. */
export function Hatch({ h = 60 }: { h?: number }) {
  return (
    <div
      className="my-6 w-full"
      style={{
        height: h,
        backgroundImage:
          'repeating-linear-gradient(45deg, var(--color-ink-ghost) 0 1px, transparent 1px 5px), repeating-linear-gradient(-45deg, var(--color-ink-faint) 0 1px, transparent 1px 7px)',
        opacity: 0.5,
      }}
      aria-hidden="true"
    />
  )
}

/** Inline red-marker highlight. */
export function Mark({ children }: { children: ReactNode }) {
  return (
    <span className="relative inline">
      <span className="ink-underline" data-active="true">
        {children}
      </span>
    </span>
  )
}

export const mdxComponents: MDXComponents = {
  h1: (p) => <h1 className="t-stamp mb-6 mt-12 text-5xl text-ink" {...p} />,
  h2: (p) => (
    <h2 className="t-stamp mb-4 mt-12 flex items-center gap-3 text-3xl text-ink">
      <span className="h-2 w-2 rotate-45 bg-blood" /> <span {...p} />
    </h2>
  ),
  h3: (p) => <h3 className="t-type mb-3 mt-8 text-sm uppercase tracking-[0.2em] text-ink-soft" {...p} />,
  p: (p) => <p className="my-5 text-[1.08rem] leading-[1.85] text-ink-soft" {...p} />,
  a: (p) => <a className="text-blood underline decoration-blood/40 underline-offset-4 hover:decoration-blood" {...p} />,
  em: (p) => <em className="t-hand text-[1.3em] not-italic text-ink" {...p} />,
  strong: (p) => <strong className="font-normal text-ink" {...p} />,
  blockquote: (p) => (
    <blockquote className="t-hand my-8 border-l-2 border-blood pl-6 text-3xl leading-snug text-ink" {...p} />
  ),
  ul: (p) => <ul className="my-5 ml-1 space-y-2" {...p} />,
  ol: (p) => <ol className="my-5 ml-5 list-decimal space-y-2 text-ink-soft" {...p} />,
  li: (p) => (
    <li className="relative pl-6 text-ink-soft marker:text-blood before:absolute before:left-0 before:text-blood before:content-['—']" {...p} />
  ),
  hr: () => (
    <div className="my-12 flex items-center justify-center gap-4 text-ink-ghost" aria-hidden="true">
      <span className="h-px flex-1 bg-ink-ghost/50" />
      <Doodle name="asterisk" size={22} />
      <span className="h-px flex-1 bg-ink-ghost/50" />
    </div>
  ),
  code: (p) => <code className="t-type rounded-sm bg-paper-3 px-1.5 py-0.5 text-[0.85em] text-blood" {...p} />,
  // custom components usable inside any .mdx page
  Plate,
  Pinboard,
  Postit,
  Pin,
  Tape,
  SideNote,
  Sticky,
  Stamp,
  Hatch,
  Mark,
  Doodle,
}
