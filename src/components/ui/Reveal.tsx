import { motion, useInView } from 'motion/react'
import { useRef, type ReactNode } from 'react'
import { useMotionSafe } from '../../lib/motion'

const ease = [0.22, 1, 0.36, 1] as const

interface RevealProps {
  children: ReactNode
  className?: string
  delay?: number
}

/** One short rise as a block enters the screen. */
export default function Reveal({ children, className = '', delay = 0 }: RevealProps) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -8% 0px' })
  const { reduce } = useMotionSafe()

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={inView || reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
      transition={{ duration: 0.4, ease, delay: delay * 0.06 }}
    >
      {children}
    </motion.div>
  )
}

export function Stagger({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -6% 0px' })
  const { reduce } = useMotionSafe()

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={reduce ? false : 'hidden'}
      animate={inView || reduce ? 'show' : 'hidden'}
      variants={{ hidden: {}, show: { transition: { staggerChildren: reduce ? 0 : 0.06 } } }}
    >
      {children}
    </motion.div>
  )
}

export function StaggerItem({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: 8 },
        show: { opacity: 1, y: 0, transition: { duration: 0.4, ease } },
      }}
    >
      {children}
    </motion.div>
  )
}

/** The gold rule of a reviewed entry: drawn once, right to left. */
export function RegisterRule({ className = '' }: { className?: string }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  const { reduce } = useMotionSafe()
  return (
    <span ref={ref} className={`block h-0.5 ${className}`} aria-hidden>
      <motion.span
        className="reg-rule"
        initial={reduce ? false : { scaleX: 0 }}
        animate={{ scaleX: inView || reduce ? 1 : 0 }}
        transition={{ duration: 0.5, ease }}
      />
    </span>
  )
}
