import { useState } from 'react'
import { NavLink, Link } from 'react-router-dom'
import { Menu, X, Plus, LogIn, LogOut } from 'lucide-react'
import { useAuth, logout } from '../lib/auth'

const LINKS = [
  { to: '/archive', label: 'Pages' },
  { to: '/roadmap', label: 'Mapa' },
  { to: '/writing', label: 'Notes' },
  { to: '/studies', label: 'Studies' },
  { to: '/tags', label: 'Tags' },
  { to: '/about', label: 'About' },
]

export default function Nav() {
  const [open, setOpen] = useState(false)
  const authed = useAuth()

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-10">
        <Link to="/" className="group flex items-center gap-2" onClick={() => setOpen(false)}>
          <span className="t-stamp text-2xl leading-none text-ink transition-colors group-hover:text-blood">
            NOCTURNE
          </span>
          <span className="t-type mt-1 hidden text-[0.55rem] tracking-[0.3em] text-ink-faint sm:inline">
            / SKETCHBOOK
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className="ink-underline t-type text-[0.7rem] uppercase tracking-[0.18em] text-ink-soft transition-colors hover:text-ink"
            >
              {({ isActive }) => (
                <span data-active={isActive} className="ink-underline">
                  {l.label}
                </span>
              )}
            </NavLink>
          ))}
          {authed ? (
            <>
              <Link
                to="/studio"
                className="t-type inline-flex items-center gap-1.5 border border-blood px-3 py-1.5 text-[0.65rem] uppercase tracking-[0.18em] text-blood transition-colors hover:bg-blood hover:text-void"
              >
                <Plus size={13} /> nova página
              </Link>
              <button onClick={logout} title="sair" className="t-type text-[0.7rem] uppercase tracking-[0.18em] text-ink-faint hover:text-blood">
                <LogOut size={15} />
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="t-type inline-flex items-center gap-1.5 text-[0.7rem] uppercase tracking-[0.18em] text-ink-soft hover:text-blood"
            >
              <LogIn size={14} /> entrar
            </Link>
          )}
        </nav>

        <button
          className="text-ink-soft transition-colors hover:text-blood md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* mobile drawer */}
      <div
        className={`grid overflow-hidden border-b border-ink-ghost/40 bg-paper/95 backdrop-blur transition-[grid-template-rows] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] md:hidden ${
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
        }`}
      >
        <nav className="flex min-h-0 flex-col">
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `t-type border-t border-ink-ghost/30 px-6 py-4 text-sm uppercase tracking-[0.2em] ${
                  isActive ? 'text-blood' : 'text-ink-soft'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
          {authed ? (
            <>
              <Link
                to="/studio"
                onClick={() => setOpen(false)}
                className="t-type flex items-center gap-2 border-t border-ink-ghost/30 px-6 py-4 text-sm uppercase tracking-[0.2em] text-blood"
              >
                <Plus size={15} /> nova página
              </Link>
              <button
                onClick={() => {
                  logout()
                  setOpen(false)
                }}
                className="t-type flex items-center gap-2 border-t border-ink-ghost/30 px-6 py-4 text-left text-sm uppercase tracking-[0.2em] text-ink-soft"
              >
                <LogOut size={15} /> sair
              </button>
            </>
          ) : (
            <Link
              to="/login"
              onClick={() => setOpen(false)}
              className="t-type flex items-center gap-2 border-t border-ink-ghost/30 px-6 py-4 text-sm uppercase tracking-[0.2em] text-ink-soft"
            >
              <LogIn size={15} /> entrar
            </Link>
          )}
        </nav>
      </div>
    </header>
  )
}
