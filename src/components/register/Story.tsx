import { useState } from 'react'
import { plainText } from '../../lib/format'

/** Long stories open with a few lines; the reader decides to go on. */
export default function Story({ text, className = '' }: { text: string; className?: string }) {
  const [open, setOpen] = useState(false)
  const clean = plainText(text)
  const long = clean.length > 420
  return (
    <div className={className}>
      <p className={`story ${long && !open ? 'line-clamp-6' : ''}`}>{clean}</p>
      {long && (
        <button type="button" className="tlink mt-2" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          {open ? 'إخفاء التفاصيل' : 'اقرئي القصة كاملة'}
        </button>
      )}
    </div>
  )
}
