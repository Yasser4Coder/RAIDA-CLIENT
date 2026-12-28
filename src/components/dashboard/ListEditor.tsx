import { useState, type FormEvent } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import Button from '../ui/Button'
import { Empty, Panel } from './parts'
import { meApi } from '../../lib/catalog'
import { asArray } from '../../lib/normalize'
import type { Member } from '../../types/api'

type Key = 'services' | 'products' | 'programs'

/** One list of the public profile. Every change is saved at once. */
export default function ListEditor({ member, field, title, note, label, placeholder, max, empty, onSaved }: {
  member: Member; field: Key; title: string; note?: string; label: string; placeholder: string; max: number; empty: string
  onSaved: () => Promise<void>
}) {
  const [items, setItems] = useState(() => asArray<string>(member[field]))
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const save = async (next: string[]) => {
    setBusy(true)
    setError(null)
    try {
      await meApi.updateProfile({ [field]: next })
      setItems(next)
      await onSaved()
      return true
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذّر الحفظ')
      return false
    } finally {
      setBusy(false)
    }
  }

  const add = async (e: FormEvent) => {
    e.preventDefault()
    const value = draft.trim()
    if (!value) return
    if (items.includes(value)) return setError('هذا العنصر مضاف من قبل')
    if (await save([...items, value])) setDraft('')
  }

  return (
    <Panel title={title} note={note} flush>
      <form onSubmit={(e) => void add(e)} className="d-add">
        <input aria-label={label} className="f-input" value={draft} maxLength={max} placeholder={placeholder} onChange={(e) => setDraft(e.target.value)} />
        <Button type="submit" disabled={busy || !draft.trim()}><Plus className="h-5 w-5" aria-hidden /> أضيفي</Button>
      </form>
      {error && <p role="alert" className="f-error px-5 pb-4">{error}</p>}
      {items.length ? (
        <ul className="d-list">
          {items.map((item) => (
            <li key={item}>
              <div>
                <span><strong>{item}</strong></span>
                <button type="button" className="d-del" disabled={busy} onClick={() => void save(items.filter((i) => i !== item))} aria-label={`حذف ${item}`}>
                  <Trash2 aria-hidden />
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : <Empty title="القائمة فارغة">{empty}</Empty>}
    </Panel>
  )
}
