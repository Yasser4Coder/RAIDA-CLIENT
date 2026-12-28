import { useCallback, useState, type FormEvent } from 'react'
import Button from '../ui/Button'
import { AreaField, SelectField, TextField } from '../register/Form'
import { PhotoField } from '../dashboard/form'
import { Sheet } from './ui'
import { errorText } from './errors'

export type AdminField = {
  name: string
  label: string
  type?: 'text' | 'email' | 'password' | 'textarea' | 'number' | 'select' | 'toggle' | 'lines' | 'url' | 'image' | 'date'
  required?: boolean
  options?: { value: string; label: string }[]
  hint?: string
  /** "4 / 5" = an Instagram feed post (1080×1350). */
  aspectRatio?: string
  /** The server accepts an empty value, so a saved one can be removed. */
  clearable?: boolean
}

type Values = Record<string, unknown>

function toFormValue(field: AdminField, initial: Values) {
  const value = initial[field.name]
  if (field.type === 'toggle') return Boolean(value)
  if (field.type === 'lines') return Array.isArray(value) ? value.join('\n') : ''
  return value == null ? '' : String(value)
}

function parseValues(fields: AdminField[], raw: Values, initial: Values) {
  const out: Values = {}
  for (const field of fields) {
    const value = raw[field.name]
    const text = typeof value === 'string' ? value.trim() : ''
    const emptied = !text && initial[field.name] != null && initial[field.name] !== ''
    if (field.type === 'toggle') {
      out[field.name] = Boolean(value)
    } else if (field.type === 'lines') {
      out[field.name] = text.split('\n').map((line) => line.trim()).filter(Boolean)
    } else if (!text) {
      if (field.clearable && emptied) out[field.name] = null
      else if (field.required) out[field.name] = field.type === 'number' ? 0 : ''
    } else if (field.type === 'number') {
      const n = Number(text)
      if (!Number.isNaN(n)) out[field.name] = n
    } else {
      out[field.name] = field.type === 'password' ? value : text
    }
  }
  return out
}

/** One form for every kind of content, built from its list of fields. */
export default function AdminEditor({ title, fields, initial, onClose, onSubmit }: {
  title: string; fields: AdminField[]; initial: Values; onClose: () => void; onSubmit: (values: Values) => Promise<void>
}) {
  const [start] = useState<Values>(() => Object.fromEntries(fields.map((f) => [f.name, toFormValue(f, initial)])))
  const [values, setValues] = useState(start)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [uploads, setUploads] = useState(0)
  const onBusy = useCallback((b: boolean) => setUploads((n) => n + (b ? 1 : -1)), [])
  const set = (name: string, value: unknown) => setValues((prev) => ({ ...prev, [name]: value }))
  const toggles = fields.filter((f) => f.type === 'toggle')

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await onSubmit(parseValues(fields, values, initial))
    } catch (err) {
      setError(errorText(err, fields))
      setBusy(false)
    }
  }

  const control = (f: AdminField) => {
    const value = String(values[f.name] ?? '')
    const common = { label: f.label, required: f.required, optional: !f.required, value }
    if (f.type === 'image')
      return (
        <PhotoField
          label={f.label} hint={f.hint ?? 'JPEG أو PNG أو WebP، حتى 5MB.'} value={value || null} name={String(values.title || values.name || 'ر')}
          shape={f.aspectRatio ? 'd-postimg' : undefined} onChange={(v) => set(f.name, v ?? '')} onBusy={onBusy}
        />
      )
    if (f.type === 'textarea' || f.type === 'lines')
      return <AreaField {...common} rows={f.type === 'lines' ? 5 : 4} onChange={(e) => set(f.name, e.target.value)} />
    if (f.type === 'select') {
      const known = !value || f.options?.some((o) => o.value === value)
      return (
        <SelectField {...common} onChange={(e) => set(f.name, e.target.value)}>
          <option value="">اختاري</option>
          {!known && <option value={value}>القيمة الحالية</option>}
          {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </SelectField>
      )
    }
    // A saved date written as text stays text; a date picker would hide it.
    const date = f.type === 'date' && /^(\d{4}-\d\d-\d\d)?$/.test(String(start[f.name]))
    const latin = /url|website|slug/.test(f.name)
    return (
      <TextField
        {...common} type={f.type === 'date' ? (date ? 'date' : 'text') : f.type ?? 'text'} dir={latin ? 'ltr' : undefined}
        autoComplete={f.type === 'password' ? 'new-password' : 'off'} onChange={(e) => set(f.name, e.target.value)}
      />
    )
  }

  return (
    <Sheet title={title} dirty={!busy && JSON.stringify(values) !== JSON.stringify(start)} onClose={onClose}>
      <form onSubmit={(e) => void submit(e)}>
        <div className="a-sheet-body">
          <div className="d-fields">
            {fields.filter((f) => f.type !== 'toggle').map((f) => (
              <div key={f.name} className={f.type === 'textarea' || f.aspectRatio ? 'd-full' : ''}>
                {control(f)}
                {f.hint && f.type !== 'image' && <p className="a-hint">{f.hint}</p>}
              </div>
            ))}
          </div>
          {toggles.length > 0 && (
            <div className="a-checks">
              {toggles.map((f) => (
                <label key={f.name}>
                  <input type="checkbox" checked={Boolean(values[f.name])} onChange={(e) => set(f.name, e.target.checked)} /> {f.label}
                </label>
              ))}
            </div>
          )}
        </div>
        <footer>
          {error && <p role="alert" className="f-error">{error}</p>}
          <Button type="submit" disabled={busy || uploads > 0}>{busy ? 'جارٍ الحفظ' : uploads ? 'جارٍ رفع الصورة' : 'احفظي'}</Button>
        </footer>
      </form>
    </Sheet>
  )
}
