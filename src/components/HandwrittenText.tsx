import { useEffect, useRef, type ElementType, type ReactNode } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/**
 * Reveals text word-by-word as if being written by hand — each word fades up
 * from a blurred, slightly rotated state with an organic stagger. Splits on
 * spaces only (keeps it accessible: the full string stays in the DOM).
 */
export default function HandwrittenText({
  children,
  as: Tag = 'span',
  className = '',
  stagger = 0.05,
  delay = 0,
}: {
  children: string
  as?: ElementType
  className?: string
  stagger?: number
  delay?: number
}): ReactNode {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const words = el.querySelectorAll<HTMLElement>('[data-word]')
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      words.forEach((w) => (w.style.opacity = '1'))
      return
    }
    const ctx = gsap.context(() => {
      gsap.fromTo(
        words,
        { opacity: 0, y: 14, rotateZ: () => gsap.utils.random(-6, 6), filter: 'blur(5px)' },
        {
          opacity: 1,
          y: 0,
          rotateZ: 0,
          filter: 'blur(0px)',
          duration: 0.5,
          ease: 'power2.out',
          stagger,
          delay,
          scrollTrigger: { trigger: el, start: 'top 85%' },
        },
      )
    }, el)
    return () => ctx.revert()
  }, [children, stagger, delay])

  const words = children.split(' ')
  return (
    <Tag ref={ref} className={className}>
      {words.map((w, i) => (
        <span key={i} data-word style={{ display: 'inline-block', opacity: 0, willChange: 'transform, opacity' }}>
          {w}
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </Tag>
  )
}
