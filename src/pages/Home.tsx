import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useAllEntries } from '../lib/userPages'
import { useReveal } from '../lib/useReveal'
import HandwrittenText from '../components/HandwrittenText'
import PageCard from '../components/PageCard'
import Doodle from '../components/Doodle'
import { ArrowDown } from 'lucide-react'

gsap.registerPlugin(ScrollTrigger)

export default function Home() {
  const hero = useRef<HTMLDivElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const latest = useAllEntries().slice(0, 6)
  const grid = useReveal<HTMLDivElement>({ stagger: 0.12 })

  useEffect(() => {
    const ctx = gsap.context(() => {
      // intro: title strokes rise out of the dark
      gsap.from('.cover-line', {
        yPercent: 110,
        opacity: 0,
        duration: 1,
        ease: 'power4.out',
        stagger: 0.12,
        delay: 0.15,
      })
      gsap.from('.cover-meta', { opacity: 0, y: 20, duration: 0.8, delay: 0.7, ease: 'power2.out', stagger: 0.1 })

      // parallax drift of the title as you scroll away
      gsap.to(title.current, {
        yPercent: 30,
        opacity: 0.15,
        ease: 'none',
        scrollTrigger: { trigger: hero.current, start: 'top top', end: 'bottom top', scrub: true },
      })
      // floating marginalia parallax
      gsap.utils.toArray<HTMLElement>('.margin-mark').forEach((m, i) => {
        gsap.to(m, {
          y: (i % 2 ? -1 : 1) * 120,
          rotate: (i % 2 ? -1 : 1) * 18,
          ease: 'none',
          scrollTrigger: { trigger: hero.current, start: 'top top', end: 'bottom top', scrub: 1.2 },
        })
      })
    }, hero)
    return () => ctx.revert()
  }, [])

  return (
    <>
      {/* ── COVER ─────────────────────────────────────────────────────────── */}
      <section ref={hero} className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-5">
        {/* scattered marginalia */}
        <Doodle name="moon" size={70} className="margin-mark absolute left-[8%] top-[18%] text-ink-ghost drift" />
        <Doodle name="spiral" size={54} className="margin-mark absolute right-[12%] top-[24%] text-ink-ghost" />
        <Doodle name="eye" size={48} className="margin-mark absolute bottom-[22%] left-[16%] text-ink-ghost" />
        <Doodle name="bolt" size={44} className="margin-mark absolute right-[18%] bottom-[26%] text-blood/40" />
        <span className="t-scrawl absolute left-[14%] top-[40%] hidden rotate-[-8deg] text-xl text-ink-faint lg:block">
          page 1 of forever
        </span>

        <p className="cover-meta t-type mb-6 text-[0.65rem] uppercase tracking-[0.5em] text-blood">
          est. {new Date().getFullYear()} · a digital sketchbook
        </p>

        <h1 ref={title} className="select-none text-center leading-[0.8]">
          <span className="block overflow-hidden">
            <span className="cover-line t-stamp block text-[22vw] text-ink md:text-[15rem]">NOCTURNE</span>
          </span>
        </h1>

        <div className="cover-meta mt-6 max-w-xl text-center">
          <HandwrittenText as="p" className="t-hand text-2xl text-ink-soft md:text-3xl">
            notes, sketches, fragments, and the things i think about at night.
          </HandwrittenText>
        </div>

        <div className="cover-meta mt-12 flex flex-col items-center gap-6 sm:flex-row">
          <Link to="/archive" className="btn-ink">
            open the book
          </Link>
          <Link to="/about" className="ink-underline t-type text-[0.7rem] uppercase tracking-[0.2em] text-ink-faint hover:text-ink">
            <span className="ink-underline">what is this?</span>
          </Link>
        </div>

        <div className="absolute bottom-8 flex flex-col items-center gap-2 text-ink-faint">
          <span className="t-type text-[0.6rem] uppercase tracking-[0.3em]">scroll</span>
          <ArrowDown size={16} className="animate-bounce" />
        </div>
      </section>

      {/* ── MANIFESTO ─────────────────────────────────────────────────────── */}
      <section className="relative mx-auto max-w-3xl px-5 py-28 md:py-40">
        <HandwrittenText
          as="p"
          className="t-hand text-center text-4xl leading-tight text-ink md:text-6xl"
          stagger={0.06}
        >
          this is not a portfolio. it is a place to be unfinished.
        </HandwrittenText>
        <p className="mx-auto mt-10 max-w-xl text-center text-lg font-light leading-relaxed text-ink-soft">
          Every page is a spread — rough pencil, ink that bleeds, half-thoughts pinned next to
          finished ones. Nothing here is trying to sell you anything. Turn the pages.
        </p>
      </section>

      {/* ── LATEST PAGES ──────────────────────────────────────────────────── */}
      <section className="relative mx-auto max-w-7xl px-5 pb-32 md:px-10">
        <div className="mb-12 flex items-end justify-between">
          <div>
            <span className="t-type text-[0.65rem] uppercase tracking-[0.3em] text-blood">recent spreads</span>
            <h2 className="t-stamp mt-2 text-5xl text-ink md:text-7xl">FROM THE DESK</h2>
          </div>
          <Link to="/archive" className="ink-underline t-type hidden text-[0.7rem] uppercase tracking-[0.2em] text-ink-soft hover:text-ink sm:block">
            <span className="ink-underline">all pages →</span>
          </Link>
        </div>

        <div ref={grid} className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {latest.map((page) => (
            <PageCard key={page.slug} page={page} />
          ))}
        </div>
      </section>
    </>
  )
}
