import { useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { getPage, pages, relatedPages, formatDate } from '../lib/pages'
import { useUserPages, useUserPagesReady, getUserPage } from '../lib/userPages'
import { useReveal } from '../lib/useReveal'
import HandwrittenText from '../components/HandwrittenText'
import Doodle from '../components/Doodle'
import { Plate } from '../components/mdx'
import UserPageView from '../components/UserPageView'
import NotFound from './NotFound'
import { ArrowLeft, ArrowRight } from 'lucide-react'

gsap.registerPlugin(ScrollTrigger)

export default function PageView() {
  const { slug } = useParams<{ slug: string }>()
  // subscribe so edits to user pages re-render live
  useUserPages()
  const ready = useUserPagesReady()
  const page = slug ? getPage(slug) : undefined
  const userPage = !page && slug ? getUserPage(slug) : undefined
  const spread = useRef<HTMLElement>(null)
  const related = useReveal<HTMLDivElement>({ stagger: 0.1 })

  useEffect(() => {
    if (!page) return
    const ctx = gsap.context(() => {
      // the spread slides up like a turned page
      gsap.from('.spread-rise', {
        y: 60,
        opacity: 0,
        duration: 0.85,
        ease: 'power3.out',
        stagger: 0.08,
      })
      // margin notes drift in from the side
      gsap.from('.margin-note', {
        x: 40,
        opacity: 0,
        rotate: 6,
        duration: 0.7,
        ease: 'power2.out',
        stagger: 0.12,
        scrollTrigger: { trigger: '.reading', start: 'top 70%' },
      })
      // a thin red progress underline tracks reading depth
      gsap.to('.read-progress', {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: { trigger: spread.current, start: 'top top', end: 'bottom bottom', scrub: true },
      })
    }, spread)
    return () => ctx.revert()
  }, [page])

  if (userPage) return <UserPageView page={userPage} />
  if (!page && !ready) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <span className="t-hand text-3xl text-ink-faint">abrindo a página…</span>
      </div>
    )
  }
  if (!page) return <NotFound />

  const Body = page.Body
  const rel = relatedPages(page)
  const idx = pages.findIndex((p) => p.slug === page.slug)
  const prev = pages[idx - 1]
  const next = pages[idx + 1]
  const wide = page.layout === 'wide'
  const hasNotes = Boolean(page.notes && page.notes.length > 0)

  return (
    <article ref={spread} className="relative">
      {/* reading progress */}
      <div className="fixed inset-x-0 top-0 z-40 h-[2px] bg-transparent">
        <div className="read-progress h-full origin-left scale-x-0 bg-blood" />
      </div>

      {/* ── spread header ─────────────────────────────────────────────────── */}
      <header className="relative mx-auto max-w-4xl px-5 pt-32 md:pt-40">
        <Link
          to="/archive"
          className="spread-rise t-type mb-10 inline-flex items-center gap-2 text-[0.7rem] uppercase tracking-[0.2em] text-ink-faint hover:text-blood"
        >
          <ArrowLeft size={14} /> back to the shelf
        </Link>

        <div className="spread-rise mb-6 flex flex-wrap items-center gap-x-6 gap-y-2">
          <span className="t-type text-[0.7rem] uppercase tracking-[0.25em] text-ink-soft">
            {formatDate(page.date)}
          </span>
          <span className="h-1 w-1 rounded-full bg-blood" />
          <span className="stamp">{page.mood}</span>
          <span className="t-hand ml-auto text-3xl text-ink-ghost">
            no. {String(page.number).padStart(2, '0')}
          </span>
        </div>

        <h1 className="spread-rise t-stamp flex items-start gap-4 text-6xl leading-[0.82] text-ink md:text-8xl">
          <Doodle name={page.symbol ?? 'ink'} size={56} className="mt-2 shrink-0 text-blood" />
          <span>{page.title}</span>
        </h1>

        <div className="spread-rise mt-6 flex flex-wrap gap-3">
          {page.tags.map((t) => (
            <Link
              key={t}
              to={`/archive?tag=${encodeURIComponent(t)}`}
              className="t-type text-[0.68rem] lowercase tracking-wide text-ink-faint hover:text-blood"
            >
              #{t}
            </Link>
          ))}
        </div>
      </header>

      {page.plate && (
        <div className="spread-rise mx-auto mt-12 max-w-4xl px-5">
          <Plate label={page.plate} ratio="16 / 9" />
        </div>
      )}

      {/* ── reading column + margin notes ─────────────────────────────────── */}
      <div
        className={`reading relative mx-auto mt-10 max-w-6xl px-5 pb-20 ${
          hasNotes ? 'grid grid-cols-1 gap-10 lg:grid-cols-[1fr_15rem]' : ''
        }`}
      >
        <div className={wide ? 'min-w-0' : 'ruled mx-auto max-w-prose px-1'}>
          <Body />
        </div>

        {/* margin notes from frontmatter */}
        {hasNotes && (
          <aside className="space-y-8 lg:pt-6">
            <span className="t-type text-[0.6rem] uppercase tracking-[0.25em] text-ink-faint">in the margin</span>
            {page.notes?.map((n, i) => (
              <p
                key={i}
                className="margin-note t-scrawl border-l-2 border-blood/50 pl-3 text-lg leading-snug text-ink-soft"
                style={{ transform: `rotate(${(i % 2 ? 1 : -1) * 1.5}deg)` }}
              >
                {n}
              </p>
            ))}
          </aside>
        )}
      </div>

      {/* ── prev / next ───────────────────────────────────────────────────── */}
      <nav className="mx-auto max-w-4xl border-t border-ink-ghost/30 px-5 py-10">
        <div className="flex items-stretch justify-between gap-6">
          {prev ? (
            <Link to={`/page/${prev.slug}`} className="group flex max-w-[45%] flex-col">
              <span className="t-type flex items-center gap-2 text-[0.6rem] uppercase tracking-[0.2em] text-ink-faint">
                <ArrowLeft size={12} /> previous
              </span>
              <span className="t-hand mt-1 text-2xl text-ink-soft group-hover:text-blood">{prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link to={`/page/${next.slug}`} className="group flex max-w-[45%] flex-col text-right">
              <span className="t-type flex items-center justify-end gap-2 text-[0.6rem] uppercase tracking-[0.2em] text-ink-faint">
                next <ArrowRight size={12} />
              </span>
              <span className="t-hand mt-1 text-2xl text-ink-soft group-hover:text-blood">{next.title}</span>
            </Link>
          ) : (
            <span />
          )}
        </div>
      </nav>

      {/* ── related ───────────────────────────────────────────────────────── */}
      {rel.length > 0 && (
        <section className="mx-auto max-w-6xl px-5 pb-32 md:px-10">
          <HandwrittenText as="h2" className="t-hand mb-8 text-4xl text-ink">
            pages that bleed into this one
          </HandwrittenText>
          <div ref={related} className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {rel.map((r) => (
              <Link
                key={r.slug}
                to={`/page/${r.slug}`}
                data-reveal
                className="torn group flex flex-col gap-2 p-5 transition-transform hover:-translate-y-1"
              >
                <span className="t-type text-[0.6rem] uppercase tracking-[0.2em] text-ink-faint">
                  no. {String(r.number).padStart(2, '0')} · {r.mood}
                </span>
                <span className="t-stamp text-2xl text-ink group-hover:text-blood">{r.title}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  )
}
