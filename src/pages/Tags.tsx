import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useAllEntries } from '../lib/userPages'
import { useReveal } from '../lib/useReveal'
import PageHeader from '../components/PageHeader'

function tally(items: string[]) {
  const map = new Map<string, number>()
  for (const item of items) map.set(item, (map.get(item) ?? 0) + 1)
  return [...map.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}

export default function Tags() {
  const entries = useAllEntries()
  const allTags = useMemo(() => tally(entries.flatMap((e) => e.tags)), [entries])
  const allMoods = useMemo(() => tally(entries.map((e) => e.mood).filter(Boolean)), [entries])
  const cloud = useReveal<HTMLDivElement>({ stagger: 0.025 })
  const moodRef = useReveal<HTMLDivElement>({ stagger: 0.05 })
  const max = Math.max(...allTags.map((t) => t.count), 1)

  return (
    <section className="mx-auto max-w-5xl px-5 pb-32 pt-32 md:pt-40">
      <PageHeader
        kicker="index"
        title="TAGS & MOODS"
        note="the recurring threads — what keeps coming back to the page"
      />

      {/* tag cloud — size scales with frequency */}
      <div ref={cloud} className="mb-24 flex flex-wrap items-baseline gap-x-7 gap-y-3">
        {allTags.map((t) => {
          const scale = 0.9 + (t.count / max) * 2.4
          return (
            <Link
              key={t.name}
              to={`/archive?tag=${encodeURIComponent(t.name)}`}
              data-reveal
              className="t-hand leading-none text-ink-soft transition-colors hover:text-blood"
              style={{ fontSize: `${scale}rem` }}
            >
              {t.name}
              <sup className="t-type ml-0.5 text-[0.5em] text-ink-faint">{t.count}</sup>
            </Link>
          )
        })}
      </div>

      {/* moods */}
      <h2 className="t-stamp mb-8 text-4xl text-ink">MOODS ON RECORD</h2>
      <div ref={moodRef} className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {allMoods.map((m) => (
          <Link
            key={m.name}
            to={`/archive?tag=${encodeURIComponent(m.name)}`}
            data-reveal
            className="torn group flex items-center justify-between px-4 py-5"
          >
            <span className="t-scrawl text-2xl text-ink transition-colors group-hover:text-blood">{m.name}</span>
            <span className="t-type text-[0.6rem] text-ink-faint">×{m.count}</span>
          </Link>
        ))}
      </div>

      <p className="t-type mt-16 text-center text-[0.65rem] uppercase tracking-[0.3em] text-ink-ghost">
        {entries.length} pages · {allTags.length} tags · {allMoods.length} moods
      </p>
    </section>
  )
}
