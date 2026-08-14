import { useEffect } from 'react'
import { Outlet, useLocation, Link } from 'react-router-dom'
import Nav from './Nav'
import Background3D from './Background3D'
import { DoodleFilters } from './Doodle'
import { useLenis } from '../lib/smooth'

export default function Layout() {
  const { pathname } = useLocation()
  const lenis = useLenis()

  // jump to top of the spread on every navigation
  useEffect(() => {
    if (lenis) lenis.scrollTo(0, { immediate: true })
    else window.scrollTo(0, 0)
  }, [pathname, lenis])

  return (
    <div className="grain vignette relative min-h-screen">
      <Background3D />
      <DoodleFilters />
      <Nav />

      <main className="relative z-10">
        <Outlet />
      </main>

      <footer className="relative z-10 border-t border-ink-ghost/30 px-5 py-12 md:px-10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="t-stamp text-4xl text-ink">NOCTURNE</p>
            <p className="t-hand mt-1 text-xl text-ink-faint">a sketchbook that never closes</p>
          </div>
          <div className="flex flex-col gap-1 text-right">
            <Link to="/about" className="t-type text-[0.7rem] uppercase tracking-[0.2em] text-ink-soft hover:text-blood">
              about this book
            </Link>
            <span className="t-type text-[0.62rem] tracking-[0.2em] text-ink-ghost">
              kept by hand · {new Date().getFullYear()}
            </span>
          </div>
        </div>
      </footer>
    </div>
  )
}
