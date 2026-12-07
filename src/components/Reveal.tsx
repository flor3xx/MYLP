import type { CSSProperties, ElementType, ReactNode } from 'react'
import { useInView, usePrefersReducedMotion } from '../hooks/useInView'

type RevealProps = {
  children: ReactNode
  className?: string
  delay?: number
  as?: ElementType
}

/**
 * Entrance state for one element: content is visible by default, moves only
 * with transform/opacity, and never animates under reduced motion.
 */
export function Reveal({ children, className, delay = 0, as = 'div' }: RevealProps) {
  const reducedMotion = usePrefersReducedMotion()
  const { ref, inView } = useInView<HTMLElement>()
  const visible = reducedMotion || inView
  const Component = as

  return (
    <Component
      ref={ref as never}
      className={`reveal${className ? ` ${className}` : ''}`}
      data-visible={visible}
      style={{ '--reveal-delay': `${delay}ms` } as CSSProperties}
    >
      {children}
    </Component>
  )
}
