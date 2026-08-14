import { Link } from 'react-router-dom'
import HandwrittenText from '../components/HandwrittenText'
import Doodle from '../components/Doodle'
import { Sticky, SideNote, Stamp } from '../components/mdx'
import { pages } from '../lib/pages'

export default function About() {
  return (
    <section className="mx-auto max-w-3xl px-5 pb-32 pt-32 md:pt-44">
      <span className="t-type text-[0.65rem] uppercase tracking-[0.35em] text-blood">colophon</span>
      <HandwrittenText as="h1" className="t-hand mt-4 text-5xl leading-tight text-ink md:text-7xl" stagger={0.05}>
        about this sketchbook
      </HandwrittenText>

      <div className="ruled mt-12 space-y-7 text-[1.1rem] font-light leading-[1.9] text-ink-soft">
        <p>
          <span className="float-left mr-3 mt-1 t-stamp text-7xl leading-[0.7] text-blood">N</span>
          octurne is a digital sketchbook — a single, living book kept in the browser. It is not a
          portfolio, not a product, not a résumé. It is the place where unfinished things are allowed
          to stay unfinished, where a thought can be pinned to the page before it is fully formed.
        </p>

        <SideNote>kept by hand. mistakes left in on purpose.</SideNote>

        <p>
          Each entry is a <em>spread</em> — it can hold written fragments, rough pencil studies,
          quotes, mood labels, dates, tags, and small marginalia scrawled in the white space. Some
          pages are mostly words. Some are mostly drawings. Most are somewhere in between.
        </p>

        <Sticky tilt={-2}>
          there is no algorithm here. just turning pages in the dark.
        </Sticky>

        <p>
          The whole thing is monochrome on purpose — black paper, bone-white ink — with a single red
          that bleeds through when something matters. <Stamp>read slowly</Stamp>
        </p>
      </div>

      {/* the easy way: in-browser studio */}
      <div className="mt-20 border-t border-ink-ghost/30 pt-12">
        <h2 className="t-stamp mb-6 flex items-center gap-3 text-3xl text-ink">
          <Doodle name="bolt" size={32} className="text-blood" /> THE EASY WAY — THE STUDIO
        </h2>
        <p className="text-ink-soft">
          Hit <Link to="/studio" className="text-blood underline decoration-blood/40 underline-offset-4">new page</Link>{' '}
          to build a spread right in the browser: upload (or drag) a scan, drop sticky notes, and{' '}
          <em>drag them</em> wherever you want on the page. Add a title, date, mood and tags, then save.
          These pages live in this browser (localStorage) — private to this device, no files to touch.
        </p>
        <p className="mt-3 text-ink-soft">
          The <code className="t-type rounded-sm bg-paper-3 px-1.5 py-0.5 text-[0.85em] text-blood">.mdx</code>{' '}
          method below is the other way — for pages you want committed into the project itself.
        </p>
      </div>

      {/* how it's built / how to add pages */}
      <div className="mt-16 border-t border-ink-ghost/30 pt-12">
        <h2 className="t-stamp mb-6 flex items-center gap-3 text-3xl text-ink">
          <Doodle name="key" size={32} className="text-blood" /> THE FILE WAY — MDX
        </h2>
        <p className="text-ink-soft">
          Every spread is one <code className="t-type rounded-sm bg-paper-3 px-1.5 py-0.5 text-[0.85em] text-blood">.mdx</code>{' '}
          file in <code className="t-type rounded-sm bg-paper-3 px-1.5 py-0.5 text-[0.85em] text-blood">src/content/pages/</code>.
          Drop in a new file with frontmatter — title, date, mood, tags, page number — write the body
          in Markdown, and it appears across the archive, the indexes, and the related-page links
          automatically. No layout code to touch.
        </p>
        <pre className="mt-6 overflow-x-auto border border-ink-ghost/40 bg-void/60 p-5 text-[0.8rem] leading-relaxed text-ink-soft">
{`---
title: The Weight of Paper
date: 2026-05-01
mood: heavy
tags: [memory, ink, hands]
kind: mixed
number: 7
symbol: moon
layout: wide          # 'wide' for full-page scans, else omit
excerpt: A short line for the archive card.
notes:
  - scribbled at 3am
related: [first-light]
---

Your page body, in **Markdown**.

# a real image inside a frame (click to zoom)
<Plate src="/pages/my-scan.png" label="study of hands" />

# an image you can STICK NOTES onto, placed anywhere with x/y
<Pinboard src="/pages/my-scan.png" caption="14/06">
  <Postit x="4%" y="12%" rotate={-3}>woke up late</Postit>
  <Postit x="62%" y="70%" tone="red">tá tudo bem ✓</Postit>
  <Tape x="44%" y="-1%" />  <Pin x="90%" y="8%" />
</Pinboard>

# loose post-its, sticky notes, margin scrawls, red ink
<Postit>a note that sits in the flow</Postit>
<Sticky>a sticky note</Sticky>  <SideNote>a margin scrawl</SideNote>  <Mark>red ink</Mark>`}
        </pre>
      </div>

      <div className="mt-16 flex flex-wrap items-center gap-6">
        <Link to="/archive" className="btn-ink">enter the archive</Link>
        <span className="t-hand text-2xl text-ink-faint">{pages.length} pages and counting…</span>
      </div>
    </section>
  )
}
