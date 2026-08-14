import { Link } from 'react-router-dom'
import type { EntryMeta } from '../lib/userPages'
import { formatDate } from '../lib/pages'
import Doodle from './Doodle'

/* A single archive entry — a notebook page tossed onto the table. Rotation,
   pin position and torn-corner side are derived from the page number so each
   card is stable but feels hand-placed and imperfect. */

const KIND_LABEL: Record<string, string> = {
  writing: 'note',
  study: 'study',
  mixed: 'spread',
}

export default function PageCard({ page }: { page: EntryMeta }) {
  const tilt = ((page.number * 37) % 9) - 4 // -4..4 deg
  const lift = (page.number * 13) % 5
  const pinLeft = 18 + ((page.number * 29) % 64)

  return (
    <Link
      to={`/page/${page.slug}`}
      data-reveal
      className="group relative block"
      style={{ transform: `rotate(${tilt}deg) translateY(${lift}px)` }}
    >
      <article
        className="torn relative flex h-full min-h-64 flex-col p-6 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1.5 group-hover:rotate-0"
      >
        {/* red thumbtack */}
        <span
          className="absolute -top-2 h-4 w-4 rounded-full bg-blood shadow-[0_3px_6px_rgba(0,0,0,0.6)]"
          style={{ left: `${pinLeft}%` }}
        />
        <span className="absolute -top-1.5 h-1 w-1 rounded-full bg-white/40" style={{ left: `calc(${pinLeft}% + 4px)` }} />

        <header className="mb-3 flex items-start justify-between gap-3">
          <span className="t-type text-[0.62rem] tracking-[0.2em] text-ink-faint">
            {formatDate(page.date)}
          </span>
          <span className="t-type text-[0.62rem] uppercase tracking-[0.2em] text-blood/80">
            {KIND_LABEL[page.kind] ?? page.kind}
          </span>
        </header>

        <div className="flex flex-1 items-start gap-3">
          <Doodle name={page.symbol ?? 'asterisk'} size={34} className="mt-1 shrink-0 text-ink-soft opacity-70" />
          <div>
            <h3 className="t-stamp text-3xl leading-[0.9] text-ink transition-colors group-hover:text-blood">
              {page.title}
            </h3>
            {page.excerpt && (
              <p className="mt-3 line-clamp-3 font-[var(--font-read)] text-sm font-light leading-relaxed text-ink-soft">
                {page.excerpt}
              </p>
            )}
          </div>
        </div>

        <footer className="mt-5 flex items-end justify-between">
          <div className="flex flex-wrap gap-2">
            {page.tags.slice(0, 3).map((t) => (
              <span key={t} className="t-type text-[0.6rem] lowercase tracking-wide text-ink-faint">
                #{t}
              </span>
            ))}
          </div>
          <span className="t-hand text-2xl leading-none text-ink-ghost">
            {String(page.number).padStart(2, '0')}
          </span>
        </footer>

        {/* mood scrawl in the corner */}
        <span className="t-scrawl pointer-events-none absolute bottom-2 left-6 text-xs text-blood/50">
          {page.mood}
        </span>
      </article>
    </Link>
  )
}
