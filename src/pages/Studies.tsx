import { Link } from 'react-router-dom'
import { formatDate } from '../lib/pages'
import { useAllEntries } from '../lib/userPages'
import { useReveal } from '../lib/useReveal'
import PageHeader from '../components/PageHeader'
import Doodle from '../components/Doodle'

export default function Studies() {
  // studies = pure visual studies only (diary spreads are 'mixed' → live in Pages)
  const studies = useAllEntries().filter((p) => p.kind === 'study')
  const grid = useReveal<HTMLDivElement>({ stagger: 0.09 })

  return (
    <section className="mx-auto max-w-7xl px-5 pb-32 pt-32 md:px-10 md:pt-40">
      <PageHeader
        kicker="visual studies"
        title="DRAWINGS"
        note="rough plates, repeated forms, hands that never come out right"
      />

      <div ref={grid} className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {studies.map((p, i) => {
          const tilt = ((p.number * 23) % 7) - 3
          return (
            <Link
              key={p.slug}
              to={`/page/${p.slug}`}
              data-reveal
              className="group block"
              style={{ transform: `rotate(${tilt}deg)` }}
            >
              <figure className="torn dotgrid relative flex aspect-square items-center justify-center overflow-hidden transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1.5 group-hover:rotate-0">
                <svg className="absolute inset-0 h-full w-full text-ink-ghost/60" preserveAspectRatio="none" aria-hidden="true">
                  <line x1="0" y1="0" x2="100%" y2="100%" stroke="currentColor" strokeWidth="1" strokeDasharray="3 7" />
                  <line x1="100%" y1="0" x2="0" y2="100%" stroke="currentColor" strokeWidth="1" strokeDasharray="3 7" />
                </svg>
                <Doodle
                  name={p.symbol ?? 'spiral'}
                  size={96}
                  className="relative text-ink-soft opacity-50 transition-all duration-500 group-hover:scale-110 group-hover:text-blood group-hover:opacity-90"
                />
                <figcaption className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-void/90 to-transparent p-4">
                  <span className="t-stamp text-2xl text-ink">{p.title}</span>
                  <span className="t-type text-[0.55rem] uppercase tracking-[0.2em] text-ink-faint">
                    {formatDate(p.date)}
                  </span>
                </figcaption>
              </figure>
              <span className="t-scrawl mt-2 block px-1 text-base text-ink-faint">— {p.mood}, plate {String(i + 1).padStart(2, '0')}</span>
            </Link>
          )
        })}
      </div>

      {studies.length === 0 && (
        <div className="flex flex-col items-center gap-4 py-24 text-center text-ink-faint">
          <Doodle name="spiral" size={48} />
          <p className="t-hand text-3xl">espaço pra estudos visuais — desenhos, referências, treinos.</p>
          <p className="t-type text-[0.6rem] uppercase tracking-[0.25em] text-ink-ghost">
            crie uma página do tipo “estudo” no estúdio e ela aparece aqui
          </p>
        </div>
      )}
    </section>
  )
}
