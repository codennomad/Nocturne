import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from 'gsap'
import { ArrowLeft, Pencil, Download } from 'lucide-react'
import type { UserPage } from '../lib/userPages'
import { formatDate } from '../lib/pages'
import { exportUserPage } from '../lib/exportMdx'
import { useAuth } from '../lib/auth'
import Doodle from './Doodle'
import StickyBoard from './StickyBoard'

/** Immersive view of a page: the scan in its frame, optional written text, and a
    whole-page sticky-note layer the reader can pin anywhere over the spread. */
export default function UserPageView({ page }: { page: UserPage }) {
  const root = useRef<HTMLElement>(null)
  const [zoom, setZoom] = useState(false)
  const authed = useAuth()

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.spread-rise', { y: 60, opacity: 0, duration: 0.85, ease: 'power3.out', stagger: 0.08 })
    }, root)
    return () => ctx.revert()
  }, [page.id])

  useEffect(() => {
    if (!zoom) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setZoom(false)
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [zoom])

  return (
    <article ref={root} className="relative min-h-screen pb-24">
      <header className="relative z-10 mx-auto max-w-5xl px-5 pt-32 md:pt-40">
        <div className="spread-rise mb-10 flex items-center justify-between">
          <Link to="/archive" className="t-type inline-flex items-center gap-2 text-[0.7rem] uppercase tracking-[0.2em] text-ink-faint hover:text-blood">
            <ArrowLeft size={14} /> voltar
          </Link>
          {authed && (
            <div className="flex items-center gap-5">
              <button
                onClick={() => alert(exportUserPage(page))}
                className="t-type inline-flex items-center gap-2 text-[0.7rem] uppercase tracking-[0.2em] text-ink-faint hover:text-blood"
                title="exportar como arquivo .mdx do projeto"
              >
                <Download size={13} /> exportar .mdx
              </button>
              <Link
                to={`/studio/${page.id}`}
                className="t-type inline-flex items-center gap-2 border border-blood px-3 py-1.5 text-[0.65rem] uppercase tracking-[0.18em] text-blood transition-colors hover:bg-blood hover:text-void"
              >
                <Pencil size={13} /> editar
              </Link>
            </div>
          )}
        </div>

        <div className="spread-rise mb-6 flex flex-wrap items-center gap-x-6 gap-y-2">
          <span className="t-type text-[0.7rem] uppercase tracking-[0.25em] text-ink-soft">{formatDate(page.date)}</span>
          <span className="h-1 w-1 rounded-full bg-blood" />
          <span className="stamp">{page.mood}</span>
          <span className="t-hand ml-auto text-3xl text-ink-ghost">no. {String(page.number).padStart(2, '0')}</span>
        </div>

        <h1 className="spread-rise t-stamp flex items-start gap-4 text-6xl leading-[0.82] text-ink md:text-8xl">
          <Doodle name={page.symbol ?? 'heart'} size={56} className="mt-2 shrink-0 text-blood" />
          <span>{page.title}</span>
        </h1>

        {page.tags.length > 0 && (
          <div className="spread-rise mt-6 flex flex-wrap gap-3">
            {page.tags.map((t) => (
              <Link key={t} to={`/archive?tag=${encodeURIComponent(t)}`} className="t-type text-[0.68rem] lowercase tracking-wide text-ink-faint hover:text-blood">
                #{t}
              </Link>
            ))}
          </div>
        )}
      </header>

      {/* the framed scan — big and legible, click to view full-size */}
      {page.image && (
        <div className="relative z-10 mx-auto mt-12 max-w-5xl px-5">
          <figure className="spread-rise relative">
            <span className="frame-tape absolute -top-3 left-[14%] z-20 h-7 w-16 -rotate-6" aria-hidden="true" />
            <span className="frame-tape absolute -top-3 right-[14%] z-20 h-7 w-16 rotate-[5deg]" aria-hidden="true" />
            <div className="relative border border-ink-faint/60 bg-paper-2 p-2 shadow-[0_26px_55px_-26px_rgba(0,0,0,0.9)]">
              <div className="relative overflow-hidden border border-ink-ghost/70 bg-void">
                <img src={page.image} alt={page.title} onClick={() => setZoom(true)} className="block w-full cursor-zoom-in" />
              </div>
            </div>
          </figure>
        </div>
      )}

      {/* optional written body */}
      {page.text && (
        <div className="relative z-10 mx-auto mt-10 max-w-prose px-5">
          <div className="ruled whitespace-pre-wrap px-1 text-[1.08rem] leading-[1.85] text-ink-soft">{page.text}</div>
        </div>
      )}

      {/* loose sticky notes — anywhere on the whole page */}
      <StickyBoard surface={`page:${page.id}`} variant="overlay" />

      {zoom && page.image && (
        <div
          className="fixed inset-0 z-[200] flex cursor-zoom-out items-center justify-center bg-void/95 p-4 backdrop-blur-sm"
          onClick={() => setZoom(false)}
          role="dialog"
          aria-label={page.title}
        >
          <img src={page.image} alt={page.title} className="max-h-full max-w-full object-contain" />
          <span className="t-type absolute bottom-6 text-[0.62rem] uppercase tracking-[0.3em] text-ink-faint">
            clique fora · esc pra fechar
          </span>
        </div>
      )}
    </article>
  )
}
