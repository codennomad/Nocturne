import { Plus, Check, Trash2, ChevronUp, ChevronDown, Circle, Dot } from 'lucide-react'
import {
  type Milestone,
  type MilestoneState,
  useRoadmap,
  addMilestone,
  updateMilestone,
  removeMilestone,
  moveMilestone,
} from '../lib/roadmap'
import { useAuth } from '../lib/auth'
import PageHeader from '../components/PageHeader'

const TOP = 150
const SLOT = 250 // vertical space per milestone
const TAIL = 130

// winding road x (as % of width) + y (px) for milestone i
const mx = (i: number) => 50 + 13 * Math.sin(i * 0.9 + 0.5)
const my = (i: number) => TOP + i * SLOT

function roadPath(count: number): string {
  if (count === 0) return ''
  const p = (i: number) => ({ x: mx(i), y: my(i) })
  const first = p(0)
  let d = `M ${first.x} ${TOP - 90} C ${first.x} ${TOP - 40}, ${first.x} ${first.y - 60}, ${first.x} ${first.y} `
  for (let i = 0; i < count - 1; i++) {
    const a = p(i)
    const b = p(i + 1)
    d += `C ${a.x} ${a.y + SLOT * 0.5}, ${b.x} ${b.y - SLOT * 0.5}, ${b.x} ${b.y} `
  }
  const last = p(count - 1)
  d += `C ${last.x} ${last.y + 50}, ${last.x} ${last.y + 75}, ${last.x} ${last.y + 95}`
  return d
}

const STATE_LABEL: Record<MilestoneState, string> = { done: 'vivido', now: 'agora', future: 'um dia' }
const nextState: Record<MilestoneState, MilestoneState> = { future: 'now', now: 'done', done: 'future' }

export default function Roadmap() {
  const milestones = useRoadmap()
  const authed = useAuth()
  const height = milestones.length ? my(milestones.length - 1) + TAIL : 420

  return (
    <section className="mx-auto max-w-4xl px-5 pb-32 pt-32 md:pt-40">
      <PageHeader
        kicker="vida & relação"
        title="O MAPA"
        note="a trilha dos três — o que já foi vivido e o que ainda querem construir"
      />

      {authed && (
        <div className="mb-10 flex items-center gap-3">
          <button onClick={() => addMilestone()} className="btn-ink inline-flex items-center gap-2">
            <Plus size={14} /> marco
          </button>
          <span className="t-type text-[0.6rem] uppercase tracking-[0.2em] text-ink-ghost">clique no símbolo do marco pra mudar de fase</span>
        </div>
      )}

      {milestones.length === 0 ? (
        <p className="t-hand py-20 text-center text-3xl text-ink-faint">
          a trilha ainda não começou.{authed ? ' adicione o primeiro marco.' : ''}
        </p>
      ) : (
        <div className="relative" style={{ height }}>
          {/* the hand-drawn road */}
          <svg
            className="absolute inset-0 h-full w-full text-ink-ghost"
            viewBox={`0 0 100 ${height}`}
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <filter id="road-rough">
                <feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="2" result="n" />
                <feDisplacementMap in="SourceGraphic" in2="n" scale="3" />
              </filter>
            </defs>
            <path
              d={roadPath(milestones.length)}
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeDasharray="1 7"
              vectorEffect="non-scaling-stroke"
              filter="url(#road-rough)"
            />
          </svg>

          {milestones.map((m, i) => {
            const left = i % 2 === 0
            return (
              <div key={m.id}>
                {/* marker on the road */}
                <button
                  onClick={() => authed && updateMilestone(m.id, { state: nextState[m.state] })}
                  disabled={!authed}
                  title={authed ? `fase: ${STATE_LABEL[m.state]} (clique pra mudar)` : STATE_LABEL[m.state]}
                  className={`absolute z-10 -translate-x-1/2 -translate-y-1/2 ${authed ? 'cursor-pointer' : 'cursor-default'}`}
                  style={{ left: `${mx(i)}%`, top: my(i) }}
                >
                  <Marker state={m.state} />
                </button>

                {/* card */}
                <div
                  className="absolute z-10 w-[42%] -translate-y-1/2"
                  style={{
                    top: my(i),
                    ...(left ? { right: `calc(${100 - mx(i)}% + 26px)` } : { left: `calc(${mx(i)}% + 26px)` }),
                  }}
                >
                  <MilestoneCard milestone={m} editable={authed} align={left ? 'right' : 'left'} index={i} total={milestones.length} />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}

function Marker({ state }: { state: MilestoneState }) {
  if (state === 'done')
    return (
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blood text-void shadow-[0_0_0_4px_rgba(224,50,45,0.18)]">
        <Check size={15} />
      </span>
    )
  if (state === 'now')
    return (
      <span className="relative flex h-7 w-7 items-center justify-center rounded-full border-2 border-blood text-blood">
        <span className="absolute inset-0 animate-ping rounded-full border-2 border-blood/50" />
        <Dot size={20} />
      </span>
    )
  return (
    <span className="flex h-6 w-6 items-center justify-center rounded-full border border-dashed border-ink-faint text-ink-faint">
      <Circle size={10} />
    </span>
  )
}

function MilestoneCard({
  milestone: m,
  editable,
  align,
  index,
  total,
}: {
  milestone: Milestone
  editable: boolean
  align: 'left' | 'right'
  index: number
  total: number
}) {
  const faded = m.state === 'future'
  return (
    <div className={`${align === 'right' ? 'text-right' : 'text-left'} ${faded ? 'opacity-70' : ''}`}>
      <span className={`stamp ${faded ? 'opacity-70' : ''}`}>{STATE_LABEL[m.state]}</span>

      {editable ? (
        <>
          <input
            defaultValue={m.title}
            onBlur={(e) => updateMilestone(m.id, { title: e.target.value })}
            className={`t-hand mt-2 w-full bg-transparent text-3xl leading-tight text-ink outline-none ${align === 'right' ? 'text-right' : 'text-left'}`}
          />
          <textarea
            defaultValue={m.text}
            onBlur={(e) => updateMilestone(m.id, { text: e.target.value })}
            rows={2}
            placeholder="o que esse marco significa…"
            className={`mt-1 w-full resize-none bg-transparent text-[1.02rem] font-light leading-relaxed text-ink-soft outline-none placeholder:text-ink-ghost ${align === 'right' ? 'text-right' : 'text-left'}`}
          />
          <div className={`mt-1 flex gap-3 ${align === 'right' ? 'justify-end' : 'justify-start'} text-ink-faint`}>
            <button onClick={() => moveMilestone(m.id, -1)} disabled={index === 0} title="subir" className="hover:text-ink disabled:opacity-30">
              <ChevronUp size={15} />
            </button>
            <button onClick={() => moveMilestone(m.id, 1)} disabled={index === total - 1} title="descer" className="hover:text-ink disabled:opacity-30">
              <ChevronDown size={15} />
            </button>
            <button onClick={() => removeMilestone(m.id)} title="apagar" className="hover:text-blood">
              <Trash2 size={14} />
            </button>
          </div>
        </>
      ) : (
        <>
          <h3 className="t-hand mt-2 text-3xl leading-tight text-ink">{m.title}</h3>
          {m.text && <p className="mt-1 text-[1.02rem] font-light leading-relaxed text-ink-soft">{m.text}</p>}
        </>
      )}
    </div>
  )
}
