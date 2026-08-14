import { useState, type FormEvent } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { Lock } from 'lucide-react'
import { useAuth, hasPassword, setPassword, login } from '../lib/auth'
import HandwrittenText from '../components/HandwrittenText'
import Doodle from '../components/Doodle'

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const authed = useAuth()
  const firstTime = !hasPassword()

  const [pw, setPw] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const from = (location.state as { from?: string } | null)?.from ?? '/'

  if (authed) {
    return (
      <section className="flex min-h-screen flex-col items-center justify-center px-5 text-center">
        <Doodle name="key" size={70} className="text-blood/60 drift" />
        <h1 className="t-stamp mt-8 text-6xl text-ink md:text-8xl">JÁ ENTROU</h1>
        <p className="t-hand mt-3 text-3xl text-ink-faint">o caderno está aberto pra você.</p>
        <Link to="/archive" className="btn-ink mt-10">ir pras páginas</Link>
      </section>
    )
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    if (pw.length < 4) return setError('use pelo menos 4 caracteres.')
    if (firstTime && pw !== confirm) return setError('as senhas não batem.')
    setBusy(true)
    try {
      if (firstTime) {
        await setPassword(pw)
        navigate(from, { replace: true })
      } else {
        const ok = await login(pw)
        if (ok) navigate(from, { replace: true })
        else setError('senha errada.')
      }
    } catch {
      setError('algo deu errado. tenta de novo.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="relative flex min-h-screen flex-col items-center justify-center px-5">
      <Doodle name="moon" size={64} className="margin-mark absolute left-[12%] top-[20%] text-ink-ghost drift" />
      <Doodle name="eye" size={48} className="absolute right-[14%] bottom-[24%] text-ink-ghost" />

      <div className="w-full max-w-sm text-center">
        <span className="t-type text-[0.65rem] uppercase tracking-[0.5em] text-blood">nocturne</span>
        <h1 className="t-stamp mt-3 text-6xl leading-[0.85] text-ink md:text-7xl">
          {firstTime ? 'CRIAR SENHA' : 'ENTRAR'}
        </h1>
        <HandwrittenText as="p" className="t-hand mt-3 text-2xl text-ink-faint">
          {firstTime ? 'defina a chave que abre o seu caderno.' : 'a chave pra editar o caderno.'}
        </HandwrittenText>

        <form onSubmit={submit} className="mt-10 flex flex-col gap-4 text-left">
          <label className="block">
            <span className="t-type mb-1.5 block text-[0.6rem] uppercase tracking-[0.22em] text-ink-faint">senha</span>
            <input
              type="password"
              value={pw}
              autoFocus
              onChange={(e) => setPw(e.target.value)}
              className="field"
              placeholder="••••••••"
            />
          </label>
          {firstTime && (
            <label className="block">
              <span className="t-type mb-1.5 block text-[0.6rem] uppercase tracking-[0.22em] text-ink-faint">confirmar</span>
              <input
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="field"
                placeholder="••••••••"
              />
            </label>
          )}

          {error && <p className="t-type text-[0.7rem] uppercase tracking-[0.1em] text-blood">{error}</p>}

          <button type="submit" disabled={busy} className="btn-ink mt-2 inline-flex items-center justify-center gap-2 disabled:opacity-50">
            <Lock size={14} /> {busy ? 'abrindo…' : firstTime ? 'criar e entrar' : 'entrar'}
          </button>
        </form>

        <Link to="/" className="ink-underline t-type mt-8 inline-block text-[0.65rem] uppercase tracking-[0.2em] text-ink-faint hover:text-ink">
          <span className="ink-underline">só dar uma olhada →</span>
        </Link>
        <p className="t-type mt-6 text-[0.55rem] leading-relaxed tracking-[0.05em] text-ink-ghost">
          a senha fica só neste navegador (hash PBKDF2). ler e colar post-its não exige login.
        </p>
      </div>
    </section>
  )
}
