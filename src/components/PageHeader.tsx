import HandwrittenText from './HandwrittenText'

/** Shared section header — kicker stamp, big stamped title, handwritten note. */
export default function PageHeader({
  kicker,
  title,
  note,
}: {
  kicker: string
  title: string
  note?: string
}) {
  return (
    <header className="mb-12 border-b border-ink-ghost/30 pb-8">
      <span className="t-type text-[0.65rem] uppercase tracking-[0.35em] text-blood">{kicker}</span>
      <h1 className="t-stamp mt-3 text-6xl leading-[0.85] text-ink md:text-8xl">{title}</h1>
      {note && (
        <HandwrittenText as="p" className="t-hand mt-4 text-2xl text-ink-faint" stagger={0.03}>
          {note}
        </HandwrittenText>
      )}
    </header>
  )
}
