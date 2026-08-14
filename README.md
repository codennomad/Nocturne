<div align="center">

# 🌑 Nocturne

### An experimental digital sketchbook — a living creative archive kept in the dark.

*Not a portfolio. Not a product. Not a résumé. A place where unfinished things are allowed to stay unfinished.*

<br />

[![Live Demo](https://img.shields.io/badge/live-nocturne.codennomad.com-8B0000?style=for-the-badge&logo=vercel&logoColor=white)](https://nocturne.codennomad.com)

[![Stars](https://img.shields.io/github/stars/codennomad/Nocturne?style=for-the-badge&color=8B0000)](https://github.com/codennomad/Nocturne/stargazers)
[![Forks](https://img.shields.io/github/forks/codennomad/Nocturne?style=for-the-badge&color=8B0000)](https://github.com/codennomad/Nocturne/network/members)
[![License](https://img.shields.io/badge/license-MIT-8B0000?style=for-the-badge)](./LICENSE)
[![Last Commit](https://img.shields.io/github/last-commit/codennomad/Nocturne?style=for-the-badge&color=8B0000)](https://github.com/codennomad/Nocturne/commits)
[![Top Language](https://img.shields.io/github/languages/top/codennomad/Nocturne?style=for-the-badge&color=8B0000)](https://github.com/codennomad/Nocturne)

<br />

[![React](https://img.shields.io/badge/React_19-000000?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-000000?style=for-the-badge&logo=typescript&logoColor=3178C6)](https://www.typescriptlang.org)
[![Three.js](https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org)
[![GSAP](https://img.shields.io/badge/GSAP-000000?style=for-the-badge&logo=greensock&logoColor=88CE02)](https://gsap.com)
[![Vite](https://img.shields.io/badge/Vite-000000?style=for-the-badge&logo=vite&logoColor=646CFF)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_4-000000?style=for-the-badge&logo=tailwindcss&logoColor=06B6D4)](https://tailwindcss.com)
[![MDX](https://img.shields.io/badge/MDX-000000?style=for-the-badge&logo=mdx&logoColor=white)](https://mdxjs.com)

</div>

---

## 📖 What is this?

**Nocturne** is a digital sketchbook — a single, living book kept in the browser. Every entry is a
*spread*: it can hold written fragments, rough pencil studies, quotes, mood labels, dates, tags, and
small marginalia scrawled in the white space. Some pages are mostly words. Some are mostly drawings.
Most are somewhere in between.

The whole thing is **monochrome on purpose** — black paper, bone-white ink — with a single **red**
that bleeds through when something matters. There is no algorithm here. Just turning pages in the dark.

> It is not a portfolio, not a product, not a résumé. It is the place where a thought can be pinned
> to the page before it is fully formed.

## ✨ Features

- **📓 Two ways to make a page** — write it as an `.mdx` file committed into the project, *or* build a spread live in the browser Studio (upload a scan, drop draggable sticky notes, set title/date/mood/tags, save).
- **🖋️ MDX content pipeline** — each page is a single `.mdx` file with YAML frontmatter; the layout, archive, routing, tag indexes and related-page links all pick it up automatically. No code edits to add a page.
- **🧲 Draggable sticky notes** — pin post-its anywhere on a spread, in paper / red / dark tones, with free rotation.
- **🌌 Three.js atmosphere** — a subtle animated 3D background sets the nocturnal mood.
- **🎞️ Hand-crafted motion** — GSAP-driven handwritten text reveals, scroll reveals, and Lenis smooth scrolling, all honoring `prefers-reduced-motion`.
- **🗂️ Archive, Tags & Roadmap** — browse the whole book by date, filter by tag, and follow where it's headed.
- **🔒 Author-only editing** — a local PBKDF2 password gate protects create / edit / delete; reading and sticky notes stay open to everyone. The password is never stored.
- **🔁 Local-first, optionally synced** — pages live in `localStorage` by default; point `VITE_API_URL` at the [Nocturne API](https://github.com/codennomad/Nocturne-api) to publish & sync across devices.
- **📱 PWA** — installable, works offline.

## 🛠️ Tech Stack

| Layer | Tech |
| --- | --- |
| Framework | **React 19** + **TypeScript** |
| Build | **Vite 6** |
| Styling | **Tailwind CSS 4** (`@theme` tokens — no `tailwind.config.ts`) |
| Content | **MDX** (`@mdx-js/rollup` + remark frontmatter) |
| 3D | **Three.js** |
| Motion | **GSAP** + **Lenis** smooth scroll |
| Routing | **React Router 7** |
| Icons | **lucide-react** |
| Crypto | Web Crypto API (**PBKDF2** password gate) |

## 🏗️ Architecture

**MDX content pipeline** — `.mdx` pages in `src/content/pages/` are pulled in eagerly with
`import.meta.glob`. Each module exposes the compiled MDX component plus its `frontmatter`
(title, date, mood, tags, kind, related slugs). `src/lib/pages.ts` turns those into the page
model that drives the archive, tag indexes, and related-page links — drop in a file and it appears.

**Three.js scenes** — `Background3D.tsx` renders the animated nocturnal backdrop behind the paper,
tuned to stay light and to respect reduced-motion preferences.

**Publish / sync via the API** — by default pages persist to `localStorage` (private to the device).
When `VITE_API_URL` is set, the Studio publishes spreads (including image uploads as data URLs)
through the [Nocturne API](https://github.com/codennomad/Nocturne-api) with a bearer token, so the
book can be read and synced across devices.

## 🚀 Getting Started

```bash
# clone
git clone https://github.com/codennomad/Nocturne.git
cd Nocturne

# install
npm install

# develop → http://localhost:5180
npm run dev

# type-check + production build → dist/
npm run build

# preview the production build
npm run preview

# lint
npm run lint
```

Optional — to publish & sync pages through the [Nocturne API](https://github.com/codennomad/Nocturne-api):

```bash
cp .env.example .env
# then set VITE_API_URL=https://your-nocturne-api-host
```

## 📁 Project Structure

```
Nocturne/
├── public/
│   ├── pages/            # sketchbook scans / plate images
│   └── ink.svg
├── src/
│   ├── components/       # Background3D, HandwrittenText, StickyBoard, Doodle, mdx, Nav, Layout…
│   ├── content/pages/    # the sketchbook — one .mdx per spread (add a file, it appears)
│   ├── lib/              # pages, userPages, auth, api, board, smooth (Lenis), useReveal, roadmap
│   ├── pages/            # routes: Home, Archive, Tags, Studies, Writing, Studio, About, Roadmap…
│   ├── App.tsx           # routing + auth gate
│   ├── main.tsx
│   └── index.css         # Tailwind 4 @theme tokens (monochrome + blood red)
├── vite.config.ts        # MDX (pre) → React → Tailwind plugins
└── index.html
```

## 📸 Screenshots

> Screenshots coming soon.

## 🔗 Related

- 🖥️ **[Nocturne API](https://github.com/codennomad/Nocturne-api)** — the Fastify backend that publishes & syncs sketchbook pages.
- 🌐 **[Live demo](https://nocturne.codennomad.com)**

## 📝 License

Released under the [MIT License](./LICENSE) © 2026 **codennomad**.

<div align="center">
<br />
<sub>black paper · bone-white ink · a single red that bleeds through when something matters</sub>
</div>
