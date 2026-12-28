import { useEffect, useState, type ChangeEvent, type ReactNode } from 'react'
import { ImagePlus, X } from 'lucide-react'
import Button from '../ui/Button'
import { Portrait } from './parts'
import { uploadApi } from '../../lib/catalog'

/** "instagram.com/x" is what people type; the server only accepts full links. */
export const fullUrl = (value: string) => {
  const v = value.trim()
  return v && !/^[a-z]+:\/\//i.test(v) && /^[\w-]+(\.[\w-]+)+/.test(v) ? `https://${v}` : v
}

/**
 * A form that follows its record until the member edits it.
 * It reports unsaved edits, so the page can warn before they are lost.
 */
export function useDraft<T extends Record<string, unknown>>(source: T, onDirty: (dirty: boolean) => void) {
  const key = JSON.stringify(source)
  const [base, setBase] = useState({ key, value: source })
  const [draft, setDraft] = useState(source)
  const dirty = JSON.stringify(draft) !== base.key

  if (key !== base.key) {
    setBase({ key, value: source })
    if (!dirty) setDraft(source)
  }

  useEffect(() => {
    onDirty(dirty)
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty, onDirty])
  useEffect(() => () => onDirty(false), [onDirty])

  return {
    draft, dirty,
    set: <K extends keyof T>(k: K, v: T[K]) => setDraft((d) => ({ ...d, [k]: v })),
    reset: () => setDraft(base.value),
    /** What was sent is now the saved version. */
    commit: (saved: T) => { setBase({ key: JSON.stringify(saved), value: saved }); setDraft(saved) },
  }
}

export function PhotoField({ label, hint, value, name, wide, shape, onChange, onBusy }: {
  label: string; hint: string; value: string | null; name: string; wide?: boolean; shape?: string
  onChange: (url: string | null) => void; onBusy: (busy: boolean) => void
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setBusy(true)
    onBusy(true)
    setError(null)
    try {
      onChange((await uploadApi.image(file)).url)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذّر رفع الصورة')
    } finally {
      setBusy(false)
      onBusy(false)
    }
  }

  return (
    <div className="d-photo">
      <Portrait src={value} name={name} className={shape ?? (wide ? 'd-wideimg' : '')} />
      <div>
        <p className="f-label">{label}</p>
        <p className="text-[14px] text-muted">{hint}</p>
        <div className="d-btns mt-2">
          <label className="d-file" aria-busy={busy}>
            <ImagePlus aria-hidden /> {busy ? 'جارٍ الرفع' : value ? 'غيّري الصورة' : 'اختاري صورة'}
            <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" disabled={busy} onChange={(e) => void pick(e)} />
          </label>
          {value && !busy && <button type="button" className="d-link" onClick={() => onChange(null)}>إزالة</button>}
        </div>
        {error && <p role="alert" className="f-error">{error}</p>}
      </div>
    </div>
  )
}

export function TagsField({ label, items, max, placeholder, onChange }: {
  label: string; items: string[]; max: number; placeholder: string; onChange: (items: string[]) => void
}) {
  const [text, setText] = useState('')
  const add = () => {
    const v = text.trim()
    if (v && !items.includes(v)) onChange([...items, v])
    setText('')
  }
  return (
    <div>
      <p className="f-label">{label}</p>
      <div className="flex gap-2">
        <input
          aria-label={label} className="f-input" value={text} maxLength={max} placeholder={placeholder}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add() } }}
        />
        <Button variant="outline" onClick={add} disabled={!text.trim()}>أضيفي</Button>
      </div>
      {items.length > 0 && (
        <ul className="d-tags">
          {items.map((i) => (
            <li key={i}>{i}<button type="button" onClick={() => onChange(items.filter((x) => x !== i))} aria-label={`حذف ${i}`}><X aria-hidden /></button></li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** Always in reach at the bottom of a long form. */
export function SaveBar({ dirty, busy, saved, error, label = 'احفظي التعديلات', onReset, children }: {
  dirty: boolean; busy: boolean; saved: boolean; error: string | null; label?: string; onReset: () => void; children?: ReactNode
}) {
  return (
    <div className="d-save" data-dirty={dirty || undefined}>
      <div aria-live="polite">
        {error ? <p role="alert" className="f-error">{error}</p>
          : dirty ? <p>لديكِ تعديلات غير محفوظة</p>
          : saved ? <p className="text-success">تم الحفظ</p>
          : children ?? <p className="text-muted">كل التعديلات محفوظة</p>}
      </div>
      <div className="d-btns">
        {dirty && <Button variant="ghost" onClick={onReset} disabled={busy}>تراجعي</Button>}
        <Button type="submit" disabled={busy || !dirty}>{busy ? 'جارٍ الحفظ' : label}</Button>
      </div>
    </div>
  )
}
