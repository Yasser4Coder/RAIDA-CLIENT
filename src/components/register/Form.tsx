import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'

type Base = { label: string; optional?: boolean }

function Shell({ id, label, optional, className, children }: Base & { id: string; className?: string; children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="f-label">
        {label}
        {optional && <span className="font-normal text-muted"> (اختياري)</span>}
      </label>
      {children}
    </div>
  )
}

export function TextField({ label, optional, className, ...props }: Base & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId()
  const ltr = props.type === 'email' || props.type === 'tel' || props.type === 'url'
  return (
    <Shell id={id} label={label} optional={optional} className={className}>
      <input id={id} className={`f-input ${ltr ? 'text-right' : ''}`} dir={ltr ? 'ltr' : undefined} {...props} />
    </Shell>
  )
}

export function SelectField({ label, optional, className, children, ...props }: Base & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId()
  return (
    <Shell id={id} label={label} optional={optional} className={className}>
      <select id={id} className="f-input" {...props}>{children}</select>
    </Shell>
  )
}

export function AreaField({ label, optional, className, ...props }: Base & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId()
  return (
    <Shell id={id} label={label} optional={optional} className={className}>
      <textarea id={id} rows={4} className="f-input" {...props} />
    </Shell>
  )
}

/** A few exclusive choices, shown at once. */
export function Choices<T extends string>({ legend, value, options, onChange }: {
  legend: string; value: T; options: readonly { value: T; label: string }[]; onChange: (v: T) => void
}) {
  const name = useId()
  return (
    <fieldset>
      <legend className="f-label">{legend}</legend>
      <div className="flex flex-wrap gap-3">
        {options.map((o) => (
          <label
            key={o.value}
            className={`flex min-h-[52px] flex-1 cursor-pointer items-center gap-3 rounded-[6px] border px-4 text-base transition-colors duration-150 ${
              value === o.value ? 'border-rose bg-rose font-semibold' : 'border-navy/45 bg-white hover:border-navy'
            }`}
          >
            <input type="radio" name={name} checked={value === o.value} onChange={() => onChange(o.value)} className="h-5 w-5 shrink-0 accent-navy" />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/** The form is gone once sent, so keyboard and screen-reader users land on the result. */
const focusOnce = (el: HTMLElement | null) => el?.focus({ preventScroll: true })

export function Sent({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div role="status" tabIndex={-1} ref={focusOnce} className="border-y border-line py-8">
      <p className="h3 text-success">{title}</p>
      <div className="mt-2 max-w-xl text-muted">{children}</div>
    </div>
  )
}
