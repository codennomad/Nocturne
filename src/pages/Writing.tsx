import { Link } from 'react-router-dom'
import { formatDate } from '../lib/pages'
import { useAllEntries } from '../lib/userPages'
import { useReveal } from '../lib/useReveal'
import PageHeader from '../components/PageHeader'
import Doodle from '../components/Doodle'

export default function Writing() {
  // notes = pure written entries only (diary spreads are 'mixed' → live in Pages)
  const notes = useAllEntries().filter((p) => p.kind === 'writing')
  const list = useReveal<HTMLDivElement>({ stagger: 0.08 })

  return (
    <section className="mx-auto max-w-4xl px-5 pb-32 pt-32 md:pt-40">
      <PageHeader
        kicker="text fragments"
        title="NOTES"
        note="things written down before they could escape — quotes, half-thoughts, confessions"
      />

      <div ref={list} className="divide-y divide-ink-ghost/30">
        {notes.map((p) => (
          <Link
            key={p.slug}
            to={`/page/${p.slug}`}
            data-reveal
            className="group grid grid-cols-[auto_1fr] items-start gap-5 py-10 transition-colors"
          >
            <span className="t-hand text-5xl leading-none text-ink-ghost transition-colors group-hover:text-blood">
              {String(p.number).padStart(2, '0')}
            </span>
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="t-type text-[0.62rem] uppercase tracking-[0.2em] text-ink-faint">
                  {formatDate(p.date)}
                </span>
                <span className="t-scrawl text-base text-blood/70">{p.mood}</span>
              </div>
              <h2 className="t-stamp text-4xl text-ink transition-colors group-hover:text-blood md:text-5xl">
                {p.title}
              </h2>
              {p.excerpt && (
                <p className="mt-3 max-w-2xl text-[1.05rem] font-light leading-relaxed text-ink-soft">
                  {p.excerpt}
                </p>
              )}
            </div>
          </Link>
        ))}
      </div>

      {notes.length === 0 && (
        <div className="flex flex-col items-center gap-4 py-24 text-center text-ink-faint">
          <Doodle name="ink" size={48} />
          <p className="t-hand text-3xl">só pra texto puro — fragmentos, frases, desabafos.</p>
          <p className="t-type text-[0.6rem] uppercase tracking-[0.25em] text-ink-ghost">
            crie uma página do tipo “nota” no estúdio e ela aparece aqui
          </p>
        </div>
      )}
    </section>
  )
}
