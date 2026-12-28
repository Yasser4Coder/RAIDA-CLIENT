import { Link } from 'react-router-dom'

type LogoProps = {
  /** full = on light, light = on navy, mark = symbol only */
  variant?: 'full' | 'mark' | 'light'
  className?: string
  to?: string | null
  size?: 'sm' | 'md' | 'lg'
}

const sizes = {
  sm: { mark: 'h-9', text: 'text-[19px]' },
  md: { mark: 'h-11', text: 'text-[22px]' },
  lg: { mark: 'h-14', text: 'text-[26px]' },
}

export function RaidaMark({ className = '', title = 'RAIDA' }: { className?: string; title?: string }) {
  return (
    <img
      src="/raida-icon.png"
      alt={title}
      width={40}
      height={40}
      className={`${className} object-contain`}
      draggable={false}
    />
  )
}

export default function Logo({ variant = 'full', className = '', to = '/', size = 'md' }: LogoProps) {
  const s = sizes[size]
  const onNavy = variant === 'light'

  const content = (
    <>
      <img
        src={onNavy ? '/media/logo-ivory.png' : '/media/logo-navy.png'}
        alt={variant === 'mark' ? 'RAIDA رائدة' : ''}
        width={223}
        height={240}
        className={`${s.mark} w-auto shrink-0`}
        draggable={false}
      />
      {variant !== 'mark' && (
        <span
          className={`font-display font-semibold leading-none ${s.text} ${onNavy ? 'text-ivory' : 'text-navy'}`}
        >
          رائدة
        </span>
      )}
    </>
  )
  const classes = `inline-flex items-center gap-2.5 ${className}`

  if (to === null) return <span className={classes}>{content}</span>

  return (
    <Link to={to} className={classes} aria-label="RAIDA رائدة، الصفحة الرئيسية">
      {content}
    </Link>
  )
}
