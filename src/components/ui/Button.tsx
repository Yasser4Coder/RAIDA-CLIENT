import { Link } from 'react-router-dom'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { safeHref } from '../../lib/safe'

type Variant = 'primary' | 'secondary' | 'gold' | 'soft' | 'outline' | 'ghost' | 'glass'
type Size = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  children: ReactNode
  to?: string
  href?: string
  className?: string
  target?: string
  rel?: string
}

/** On light: primary (navy) or outline. On navy: gold or glass. */
const variants: Record<Variant, string> = {
  primary: 'bg-navy text-ivory hover:bg-navy-soft',
  secondary: 'bg-transparent text-navy border border-navy hover:bg-navy hover:text-ivory',
  gold: 'bg-gold text-navy hover:bg-gold-light',
  soft: 'bg-sand text-navy hover:bg-navy/10',
  outline: 'bg-transparent text-navy border border-navy hover:bg-navy hover:text-ivory',
  ghost: 'bg-transparent text-navy hover:bg-navy/6',
  glass: 'bg-transparent text-ivory border border-ivory/60 hover:bg-ivory hover:text-navy',
}

const sizes: Record<Size, string> = {
  sm: 'min-h-11 px-4 text-[15px] gap-1.5',
  md: 'min-h-12 px-5 text-base gap-2',
  lg: 'min-h-[52px] px-7 text-base gap-2.5',
}

export default function Button({
  variant = 'primary',
  size = 'md',
  children,
  to,
  href,
  className = '',
  type = 'button',
  target,
  rel,
  ...props
}: ButtonProps) {
  const classes = `inline-flex items-center justify-center rounded-[6px] text-center font-semibold leading-snug select-none cursor-pointer transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${sizes[size]} ${className}`

  if (to) {
    return (
      <Link to={to} className={classes} target={target} rel={rel}>
        {children}
      </Link>
    )
  }

  if (href) {
    const safe = safeHref(href) || (href.startsWith('/') && !href.startsWith('//') ? href : undefined)
    if (!safe) return null
    const external = /^https?:/i.test(safe) || Boolean(target)
    return (
      <a
        href={safe}
        className={classes}
        target={target ?? (external ? '_blank' : undefined)}
        rel={rel ?? (external ? 'noreferrer' : undefined)}
      >
        {children}
      </a>
    )
  }

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  )
}
