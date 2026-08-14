/* Hand-drawn SVG glyphs, keyed by name. Rough, single-stroke, imperfect —
   used as page symbols, section marks, and scattered marginalia. */

type DoodleName =
  | 'moon' | 'eye' | 'star' | 'spiral' | 'arrow' | 'bolt'
  | 'skull' | 'ink' | 'asterisk' | 'cross' | 'wave' | 'key' | 'heart'

const PATHS: Record<DoodleName, string> = {
  moon: 'M34 6c-9 2-16 10-16 20s7 18 16 20C20 64 8 52 8 36S20 8 34 6z',
  eye: 'M6 24c8-12 28-12 36 0-8 12-28 12-36 0z M24 16a8 8 0 100 16 8 8 0 100-16z',
  star: 'M24 4l5 14 15 1-11 10 4 15-13-9-13 9 4-15L4 19l15-1z',
  spiral: 'M24 24a6 6 0 11-7 6 12 12 0 1014-3 18 18 0 10-21 8',
  arrow: 'M4 24h36 M28 12l14 12-14 12',
  bolt: 'M26 4L8 28h12l-4 16 20-26H24z',
  skull: 'M24 6C13 6 6 14 6 24c0 6 3 9 6 12v6h6v-4h3v4h6v-4h3v4h6v-6c3-3 6-6 6-12 0-10-7-18-18-18z M16 24a3 3 0 100 6 3 3 0 100-6z M32 24a3 3 0 100 6 3 3 0 100-6z',
  ink: 'M24 6c-6 10-14 16-14 24a14 14 0 0028 0c0-8-8-14-14-24z',
  asterisk: 'M24 6v36 M9 15l30 18 M39 15L9 33',
  cross: 'M24 6v36 M10 22h28',
  wave: 'M4 24c5-8 11-8 16 0s11 8 16 0',
  key: 'M30 18a8 8 0 10-8 8l-12 12 4 4 4-4 4 4 4-4-4-4 4-4a8 8 0 004-8z',
  heart: 'M24 40C10 31 6 21 12 15c4-4 9-2 12 2 3-4 8-6 12-2 6 6 2 16-12 25z',
}

export default function Doodle({
  name,
  size = 40,
  className = '',
  stroke = 'currentColor',
}: {
  name: string
  size?: number
  className?: string
  stroke?: string
}) {
  const key = (name in PATHS ? name : 'asterisk') as DoodleName
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      stroke={stroke}
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      style={{ filter: 'url(#rough)' }}
    >
      <path d={PATHS[key]} />
    </svg>
  )
}

/** A single SVG filter def (rough displacement) referenced by all doodles.
    Mount once near the app root. */
export function DoodleFilters() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        <filter id="rough">
          <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" />
        </filter>
      </defs>
    </svg>
  )
}
