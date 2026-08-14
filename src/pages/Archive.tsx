import { useMemo, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { type PageKind } from '../lib/pages'
import { useAllEntries } from '../lib/userPages'
import { useReveal } from '../lib/useReveal'
import PageCard from '../components/PageCard'
import PageHeader from '../components/PageHeader'

type Filter = 'all' | PageKind

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'everything' },
  { key: 'writing', label: 'notes' },
  { key: 'study', label: 'studies' },
  { key: 'mixed', label: 'spreads' },
]

export default function Archive() {
  const [filter, setFilter] = useState<Filter>('all')
  const [params, setParams] = useSearchParams()
  const tag = params.get('tag')
  const entries = useAllEntries()

  const shown = useMemo(() => {
    // already newest-first from useAllEntries
    let list = entries
    // `tag` may be an actual tag or a mood — match either
    if (tag) list = list.filter((p) => p.tags.includes(tag) || p.mood === tag)
    if (filter !== 'all') list = list.filter((p) => p.kind === filter)
    return list
  }, [entries, filter, tag])

  // remount the grid on filter change so the reveal replays
  const grid = useReveal<HTMLDivElement>({ stagger: 0.06 })

  return (
    <section className="mx-auto max-w-7xl px-5 pb-32 pt-32 md:px-10 md:pt-40">
      <PageHeader
        kicker="the archive"
        title="ALL PAGES"
        note={`${entries.length} spreads kept · scattered, dog-eared, in no real order`}
      />

      {/* filter bar */}
      <div className="mb-14 flex flex-wrap items-center gap-x-6 gap-y-3">
        <Link
          to="/studio"
          className="t-type mr-2 inline-flex items-center gap-1.5 border border-blood px-3 py-1.5 text-[0.65rem] uppercase tracking-[0.18em] text-blood transition-colors hover:bg-blood hover:text-void"
        >
          <Plus size={13} /> nova página
        </Link>
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`t-type text-[0.72rem] uppercase tracking-[0.2em] transition-colors ${
              filter === f.key ? 'text-blood' : 'text-ink-faint hover:text-ink'
            }`}
          >
            <span className="ink-underline" data-active={filter === f.key}>
              {f.label}
            </span>
          </button>
        ))}

        {tag && (
          <button
            onClick={() => setParams({})}
            className="t-type ml-auto text-[0.7rem] uppercase tracking-[0.15em] text-blood"
          >
            #{tag} ✕
          </button>
        )}
      </div>

      <div
        key={`${filter}-${tag}`}
        ref={grid}
        className="grid grid-cols-1 gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3"
      >
        {shown.map((page) => (
          <PageCard key={page.slug} page={page} />
        ))}
      </div>

      {shown.length === 0 && (
        <p className="t-hand mt-16 text-center text-3xl text-ink-faint">nada nessa prateleira ainda.</p>
      )}
    </section>
  )
}
