import { useEffect, useRef, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight, ExternalLink, Pencil, Trash2, X } from 'lucide-react'
import { Empty } from '../dashboard/parts'
import { ErrorBlock, LoadingBlock } from '../ui/StateBlocks'
import { formatNumber } from '../../lib/format'
import type { ApiListMeta } from '../../types/api'

/** Waits only for the first load, so a list never disappears while it refreshes. */
export function Load<T>({ state, children }: {
  state: { data: T | null; loading: boolean; error: string | null; reload: () => void }; children: (data: T) => ReactNode
}) {
  if (state.error) return <div className="d-panel d-body"><ErrorBlock message={state.error} onRetry={state.reload} /></div>
  if (!state.data) return <LoadingBlock />
  return <div className="a-load" aria-busy={state.loading}>{children(state.data)}</div>
}

export type Column<T> = { label: string; cell: (item: T) => ReactNode; className?: string }

/** A table on wide screens. On a phone each row becomes a labelled block. */
export function Table<T extends { id: string }>({ caption, items, columns, actions, empty }: {
  caption: string; items: T[]; columns: Column<T>[]; actions?: (item: T) => ReactNode; empty: ReactNode
}) {
  if (!items.length) return empty
  return (
    <div className="a-scroll">
      <table className="a-table">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {columns.map((c) => <th key={c.label} scope="col">{c.label}</th>)}
            {actions && <th scope="col"><span className="sr-only">إجراءات</span></th>}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              {columns.map((c, i) => <td key={c.label} data-label={i ? c.label : undefined} className={c.className}>{c.cell(item)}</td>)}
              {actions && <td className="a-acts"><div>{actions(item)}</div></td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Actions({ name, href, onEdit, onDelete }: { name: string; href?: string; onEdit?: () => void; onDelete?: () => void }) {
  return (
    <>
      {href && <a className="a-act" href={href} target="_blank" rel="noreferrer" title="عرض في الموقع" aria-label={`عرض ${name} في الموقع`}><ExternalLink aria-hidden /></a>}
      {onEdit && <button type="button" className="a-act" onClick={onEdit} title="تعديل" aria-label={`تعديل ${name}`}><Pencil aria-hidden /></button>}
      {onDelete && <button type="button" className="a-act a-del" onClick={onDelete} title="حذف" aria-label={`حذف ${name}`}><Trash2 aria-hidden /></button>}
    </>
  )
}

/** Which list of a section is open. */
export function Views<T extends string>({ label, value, options, onChange }: {
  label: string; value: T; options: readonly { id: T; label: string; count?: number }[]; onChange: (id: T) => void
}) {
  return (
    <div className="d-filters a-views" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} type="button" aria-pressed={o.id === value} onClick={() => onChange(o.id)}>
          {o.label}{o.count ? <span> {formatNumber(o.count)}</span> : null}
        </button>
      ))}
    </div>
  )
}

export const Nothing = ({ title, children }: { title: string; children?: ReactNode }) => <Empty title={title}>{children}</Empty>

export function Pager({ meta, page, onPage }: { meta?: ApiListMeta | null; page: number; onPage: (page: number) => void }) {
  if (!meta || meta.totalPages <= 1) return null
  const from = (page - 1) * meta.limit + 1
  return (
    <nav className="a-pager" aria-label="الصفحات">
      <p>{formatNumber(from)} إلى {formatNumber(Math.min(page * meta.limit, meta.total))} من {formatNumber(meta.total)}</p>
      <div>
        <button type="button" className="a-act" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="الصفحة السابقة"><ChevronRight aria-hidden /></button>
        <span>صفحة {page} من {meta.totalPages}</span>
        <button type="button" className="a-act" disabled={page >= meta.totalPages} onClick={() => onPage(page + 1)} aria-label="الصفحة التالية"><ChevronLeft aria-hidden /></button>
      </div>
    </nav>
  )
}

/** An editing panel beside the page. It asks before throwing away unsaved edits. */
export function Sheet({ title, note, wide, dirty, onClose, children }: {
  title: string; note?: ReactNode; wide?: boolean; dirty: boolean; onClose: () => void; children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current
    if (el && !el.open) el.showModal()
    document.documentElement.style.overflow = 'hidden'
    return () => { document.documentElement.style.overflow = '' }
  }, [])
  const ask = () => {
    if (!dirty || window.confirm('لديكِ تعديلات غير محفوظة. هل تغلقين دون حفظها؟')) onClose()
  }
  return (
    <dialog
      ref={ref} className={`a-sheet ${wide ? 'a-wide' : ''}`} aria-label={title} onClose={(e) => e.target === e.currentTarget && onClose()}
      onCancel={(e) => { if (e.target === e.currentTarget) { e.preventDefault(); ask() } }}
      onMouseDown={(e) => e.target === e.currentTarget && ask()}
    >
      <div className="a-sheet-in">
        <header>
          <div><h2>{title}</h2>{note && <p>{note}</p>}</div>
          <button type="button" className="a-act" onClick={ask} aria-label="إغلاق"><X aria-hidden /></button>
        </header>
        {children}
      </div>
    </dialog>
  )
}
