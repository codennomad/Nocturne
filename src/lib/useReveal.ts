import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/**
 * Scroll-triggered cinematic reveal. Animates direct children matching
 * `[data-reveal]` (or the element itself) up into view with an organic stagger.
 * Page reveals run 0.5–0.8s with soft paper easing, per the design spec.
 */
export function useReveal<T extends HTMLElement = HTMLDivElement>(
  opts: { y?: number; stagger?: number; start?: string; once?: boolean } = {},
) {
  const ref = useRef<T>(null)
  const { y = 36, stagger = 0.09, start = 'top 82%', once = true } = opts

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.querySelectorAll('[data-reveal]').forEach((c) => ((c as HTMLElement).style.opacity = '1'))
      return
    }

    const targets = el.querySelectorAll<HTMLElement>('[data-reveal]')
    const items = targets.length ? targets : [el]

    const ctx = gsap.context(() => {
      gsap.fromTo(
        items,
        { opacity: 0, y, filter: 'blur(6px)', rotate: () => gsap.utils.random(-1.2, 1.2) },
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          rotate: 0,
          duration: 0.7,
          ease: 'power3.out',
          stagger,
          scrollTrigger: { trigger: el, start, toggleActions: once ? 'play none none none' : 'play reverse play reverse' },
        },
      )
    }, el)

    return () => ctx.revert()
  }, [y, stagger, start, once])

  return ref
}
