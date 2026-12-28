import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

type AuthShellProps = {
  children: ReactNode
  /** Short line beside the form */
  tagline?: string
}

/** Account screens: one quiet column of text, one form. */
export default function AuthShell({ children, tagline = 'مجتمع مهني لرائدات الأعمال في الجزائر' }: AuthShellProps) {
  return (
    <div className="site bg-ivory">
      <div className="wrap grid min-h-[80vh] gap-10 pb-20 pt-[calc(var(--header-h)+32px)] lg:grid-cols-12 lg:gap-x-8 lg:pt-[calc(var(--header-h)+64px)]">
        <aside className="hidden lg:col-span-5 lg:block">
          <img
            src="/media/atelier-1080.webp"
            alt=""
            width={1080}
            height={1350}
            className="aspect-[4/5] max-h-[70vh] w-full rounded-[4px] object-cover object-top"
          />
          <p className="h3 mt-6 max-w-[20em]">{tagline}</p>
          <p className="mt-2 text-[15px] text-muted">
            تحتاجين مساعدة؟ <Link to="/about#contact" className="underline underline-offset-4">تواصلي معنا</Link>
          </p>
        </aside>
        <div className="lg:col-span-6 lg:col-start-7">{children}</div>
      </div>
    </div>
  )
}

export function AuthField({
  label,
  hint,
  children,
  htmlFor,
}: {
  label: string
  hint?: string
  children: ReactNode
  htmlFor?: string
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={htmlFor} className="f-label">{label}</label>
        {hint && <span className="text-[14px] text-muted">{hint}</span>}
      </div>
      {children}
    </div>
  )
}

export const authInputClass = 'f-input'

export function AuthAlert({ tone = 'error', children }: { tone?: 'error' | 'success' | 'info'; children: ReactNode }) {
  const tones = {
    error: 'border-error text-error',
    success: 'border-success text-success',
    info: 'border-line text-navy',
  }
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`border-y py-3 text-base ${tones[tone]}`}>
      {children}
    </div>
  )
}
