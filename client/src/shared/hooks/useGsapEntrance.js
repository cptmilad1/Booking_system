import { useLayoutEffect } from 'react'
import { gsap } from 'gsap'

export function useGsapEntrance(ref, selector = '[data-enter]') {
  useLayoutEffect(() => {
    if (!ref.current) return undefined

    const context = gsap.context(() => {
      gsap.fromTo(
        ref.current.querySelectorAll(selector),
        { opacity: 1, y: 18 },
        { opacity: 1, y: 0, duration: 0.55, stagger: 0.06, ease: 'power2.out' },
      )
    }, ref)

    return () => context.revert()
  }, [ref, selector])
}
