import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { Upload, Save, X } from 'lucide-react'
import {
  type UserPage,
  fileToImage,
  getUserPage,
  persistPage,
  removePage,
  makeSlug,
  takenSlugs,
  newId,
  nextNumber,
} from '../lib/userPages'
import { apiEnabled, getToken, setToken, ApiAuthError } from '../lib/api'

/* The page editor: the scan + its metadata. Post-its are NOT here — they live on
   the page itself when you open it (see UserPageView's sticky layer). */
export default function Studio() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const editing = Boolean(id)

  const [title, setTitle] = useState('')
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [mood, setMood] = useState('')
  const [tagsInput, setTagsInput] = useState('')
  const [kind, setKind] = useState<UserPage['kind']>('mixed')
  const [symbol, setSymbol] = useState('heart')
  const [text, setText] = useState('')
  const [image, setImage] = useState<string | undefined>()
  const [imageRatio, setImageRatio] = useState<number | undefined>()
  const [busy, setBusy] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [token, setTokenState] = useState(getToken())

  const createdAt = useRef<number>(Date.now())
  const numberRef = useRef<number>(0)
  const keepPostits = useRef<UserPage['postits']>([])
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!id) {
      numberRef.current = nextNumber()
      return
    }
    const p = getUserPage(id)
    if (!p) {
      navigate('/archive')
      return
    }
    setTitle(p.title)
    setDate(p.date)
    setMood(p.mood)
    setTagsInput(p.tags.join(', '))
    setKind(p.kind)
    setSymbol(p.symbol ?? 'heart')
    setText(p.text ?? '')
    setImage(p.image)
    setImageRatio(p.imageRatio)
    keepPostits.current = p.postits ?? []
    createdAt.current = p.createdAt
    numberRef.current = p.number
  }, [id, navigate])

  const ingest = useCallback(async (file: File | undefined) => {
    if (!file || !file.type.startsWith('image/')) return
    setBusy(true)
    setError(null)
    try {
      const { dataUrl, ratio } = await fileToImage(file)
      setImage(dataUrl)
      setImageRatio(ratio)
    } catch {
      setError('não consegui ler essa imagem — tenta outra.')
    } finally {
      setBusy(false)
    }
  }, [])

  const save = async () => {
    const t = title.trim()
    if (!t) {
      setError('dá um título pra página.')
      return
    }
    const tags = tagsInput
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
    const existing = editing ? getUserPage(id!) : undefined
    const slug = existing?.slug ?? makeSlug(t, takenSlugs(id))

    const page: UserPage = {
      id: id ?? newId(),
      slug,
      title: t,
      date,
      mood: mood.trim() || 'sem rótulo',
      tags,
      kind,
      number: numberRef.current,
      symbol: symbol.trim() || 'heart',
      excerpt: (text.trim() || '').slice(0, 160),
      text: text.trim() || undefined,
      image,
      imageRatio,
      postits: keepPostits.current,
      createdAt: createdAt.current,
      updatedAt: Date.now(),
    }
    setSaving(true)
    setError(null)
    try {
      const saved = await persistPage(page)
      navigate(`/page/${saved.slug}`)
    } catch (e) {
      if (e instanceof ApiAuthError) setError('precisa do token de publicação — cole ele abaixo e salve de novo.')
      else if (apiEnabled) setError('não consegui publicar — o backend está fora do ar?')
      else setError('o armazenamento do navegador encheu. tenta uma imagem menor ou apague páginas antigas.')
    } finally {
      setSaving(false)
    }
  }

  const remove = async () => {
    if (id && confirm('apagar esta página? não dá pra desfazer.')) {
      try {
        await removePage(id)
      } catch {
        /* navigate away regardless */
      }
      navigate('/archive')
    }
  }

  const ratio = imageRatio ?? 3 / 4

  return (
    <section className="mx-auto max-w-5xl px-5 pb-32 pt-32 md:pt-40">
      <header className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-ink-ghost/30 pb-6">
        <div>
          <span className="t-type text-[0.65rem] uppercase tracking-[0.35em] text-blood">o estúdio</span>
          <h1 className="t-stamp mt-2 text-5xl text-ink md:text-7xl">{editing ? 'EDITAR PÁGINA' : 'NOVA PÁGINA'}</h1>
          <p className="t-hand mt-2 text-2xl text-ink-faint">a imagem e os detalhes — os post-its tu cola depois, na própria página</p>
        </div>
        <Link to={editing ? `/page/${getUserPage(id!)?.slug ?? ''}` : '/archive'} className="t-type text-[0.7rem] uppercase tracking-[0.2em] text-ink-faint hover:text-blood">
          cancelar
        </Link>
      </header>

      {/* image */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <button onClick={() => fileRef.current?.click()} className="btn-ink inline-flex items-center gap-2">
          <Upload size={14} /> {image ? 'trocar imagem' : 'subir imagem'}
        </button>
        {busy && <span className="t-type text-[0.65rem] uppercase tracking-[0.2em] text-ink-faint">otimizando…</span>}
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => ingest(e.target.files?.[0])} />
      </div>

      <figure
        className="relative"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          ingest(e.dataTransfer.files?.[0])
        }}
      >
        <span className="frame-tape absolute -top-3 left-[14%] z-10 h-7 w-16 -rotate-6" aria-hidden="true" />
        <span className="frame-tape absolute -top-3 right-[14%] z-10 h-7 w-16 rotate-[5deg]" aria-hidden="true" />
        <div className="border border-ink-faint/60 bg-paper-2 p-2 shadow-[0_26px_55px_-26px_rgba(0,0,0,0.9)]">
          <div className="relative overflow-hidden border border-ink-ghost/70 bg-void" style={{ aspectRatio: image ? undefined : String(ratio) }}>
            {image ? (
              <img src={image} alt="" className="block w-full" />
            ) : (
              <button
                onClick={() => fileRef.current?.click()}
                className="dotgrid flex min-h-[360px] w-full flex-col items-center justify-center gap-3 text-ink-faint transition-colors hover:text-ink"
              >
                <Upload size={32} />
                <span className="t-hand text-2xl">arraste o desenho aqui</span>
                <span className="t-type text-[0.6rem] uppercase tracking-[0.25em]">ou clique pra escolher</span>
              </button>
            )}
          </div>
        </div>
      </figure>

      {/* fields */}
      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field label="título" className="sm:col-span-2">
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Meu dia" className="field" />
        </Field>
        <Field label="data">
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="field" />
        </Field>
        <Field label="humor">
          <input value={mood} onChange={(e) => setMood(e.target.value)} placeholder="grato" className="field" />
        </Field>
        <Field label="tags (separe por vírgula)" className="sm:col-span-2">
          <input value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} placeholder="yumi, nana, diario" className="field" />
        </Field>
        <Field label="tipo">
          <select value={kind} onChange={(e) => setKind(e.target.value as UserPage['kind'])} className="field">
            <option value="mixed">spread</option>
            <option value="writing">nota</option>
            <option value="study">estudo</option>
          </select>
        </Field>
        <Field label="símbolo">
          <select value={symbol} onChange={(e) => setSymbol(e.target.value)} className="field">
            {['heart', 'moon', 'eye', 'star', 'spiral', 'bolt', 'ink', 'key', 'wave', 'asterisk'].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </Field>
        <Field label="texto (opcional)" className="sm:col-span-2">
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} placeholder="escreva sobre o dia…" className="field resize-none" />
        </Field>
        {apiEnabled && (
          <Field label="token de publicação" className="sm:col-span-2">
            <input type="password" value={token} onChange={(e) => { setTokenState(e.target.value); setToken(e.target.value) }} placeholder="cole o token do servidor" className="field" />
          </Field>
        )}
      </div>

      {error && <p className="t-type mt-5 text-[0.7rem] uppercase tracking-[0.1em] text-blood">{error}</p>}

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button onClick={save} disabled={saving} className="btn-ink inline-flex items-center gap-2 disabled:opacity-50">
          <Save size={14} /> {saving ? 'salvando…' : editing ? 'salvar' : apiEnabled ? 'publicar página' : 'criar página'}
        </button>
        {editing && (
          <button onClick={remove} className="t-type inline-flex items-center gap-2 text-[0.7rem] uppercase tracking-[0.2em] text-ink-faint hover:text-blood">
            <X size={14} /> apagar
          </button>
        )}
        <span className="t-type ml-auto text-[0.58rem] tracking-[0.05em] text-ink-ghost">
          {apiEnabled ? 'publicado no servidor' : 'salvo neste navegador'}
        </span>
      </div>
    </section>
  )
}

function Field({ label, children, className = '' }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="t-type mb-1.5 block text-[0.6rem] uppercase tracking-[0.22em] text-ink-faint">{label}</span>
      {children}
    </label>
  )
}
