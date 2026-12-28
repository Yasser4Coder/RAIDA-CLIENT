import { Plus } from 'lucide-react'
import Button from '../ui/Button'
import { Panel } from '../dashboard/parts'
import { useAsyncData } from '../../hooks/useAsyncData'
import { adminApi } from '../../lib/catalog'
import type { Editor } from './editors'
import { useAdmin } from './context'
import { Actions, Load, Nothing, Table, Views } from './ui'

type Row = { id: string; title: string; detail: string; published?: boolean; featured?: boolean; editor: Editor; remove: () => Promise<unknown> }
type List = { id: string; label: string; where: string; add: string; kind: 'announcement' | 'opportunity' | 'program' | 'story' | 'stat' | 'card' | 'category'; load: () => Promise<Row[]> }

const LISTS: List[] = [
  {
    id: 'announcements', label: 'الإعلانات', where: 'صفحة الإعلانات والصفحة الرئيسية', add: 'أضيفي إعلانًا', kind: 'announcement',
    load: async () => (await adminApi.announcements()).map((item) => ({ id: item.id, title: item.title, detail: [item.category, item.source].filter(Boolean).join('، '), published: item.isPublished !== false, featured: item.featured, editor: { kind: 'announcement', item }, remove: () => adminApi.deleteAnnouncement(item.id) })),
  },
  {
    id: 'opportunities', label: 'الفرص', where: 'صفحة الفرص ولوحات العضوات', add: 'أضيفي فرصة', kind: 'opportunity',
    load: async () => (await adminApi.opportunities()).map((item) => ({ id: item.id, title: item.title, detail: [item.type, item.deadline && `حتى ${item.deadline}`].filter(Boolean).join('، '), published: item.isPublished !== false, editor: { kind: 'opportunity', item }, remove: () => adminApi.deleteOpportunity(item.id) })),
  },
  {
    id: 'programs', label: 'البرامج', where: 'صفحة البرامج', add: 'أضيفي برنامجًا', kind: 'program',
    load: async () => (await adminApi.programs()).map((item) => ({ id: item.id, title: item.title, detail: [item.kind === 'annual' ? 'سنوي' : 'متخصص', item.field].filter(Boolean).join('، '), published: item.isPublished !== false, editor: { kind: 'program', item }, remove: () => adminApi.deleteProgram(item.id) })),
  },
  {
    id: 'stories', label: 'قصص النجاح', where: 'الصفحة الرئيسية', add: 'أضيفي قصة', kind: 'story',
    load: async () => (await adminApi.stories()).map((item) => ({ id: item.id, title: item.title, detail: `${item.author}، ${item.category}`, published: item.isPublished !== false, featured: item.featured, editor: { kind: 'story', item }, remove: () => adminApi.deleteStory(item.id) })),
  },
  {
    id: 'stats', label: 'أرقام المنصة', where: 'شريط الأرقام في الصفحة الرئيسية', add: 'أضيفي رقمًا', kind: 'stat',
    load: async () => (await adminApi.stats()).map((item) => ({ id: item.id, title: item.label, detail: `${item.value}${item.suffix || ''}`, editor: { kind: 'stat', item }, remove: () => adminApi.deleteStat(item.id) })),
  },
  {
    id: 'cards', label: 'بطاقات المجتمع', where: 'صفحة المجتمع', add: 'أضيفي بطاقة', kind: 'card',
    load: async () => (await adminApi.communityCards()).map((item) => ({ id: item.id, title: item.title, detail: item.description, editor: { kind: 'card', item }, remove: () => adminApi.deleteCommunityCard(item.id) })),
  },
  {
    id: 'categories', label: 'تصنيفات الخدمات', where: 'صفحة الخدمات', add: 'أضيفي تصنيفًا', kind: 'category',
    load: async () => (await adminApi.serviceCategories()).map((item) => ({ id: item.id, title: item.name, detail: `عدد العناصر: ${item.count}`, editor: { kind: 'category', item }, remove: () => adminApi.deleteServiceCategory(item.id) })),
  },
]

function ContentList({ list }: { list: List }) {
  const { edit, remove } = useAdmin()
  const state = useAsyncData(list.load, [])
  const drafts = state.data?.some((r) => r.published !== undefined)
  return (
    <Panel title={list.label} note={`المكان: ${list.where}`} flush action={<Button size="sm" onClick={() => edit({ kind: list.kind }, state.reload)}><Plus aria-hidden /> {list.add}</Button>}>
      <Load state={state}>
        {(rows) => (
          <Table
            caption={list.label} items={rows} empty={<Nothing title="القائمة فارغة">ما تضيفينه هنا يظهر في: {list.where}.</Nothing>}
            columns={[
              { label: 'العنوان', cell: (r) => <strong>{r.title}</strong>, className: 'a-text' },
              { label: 'التفاصيل', cell: (r) => <span className="line-clamp-2">{r.detail}</span>, className: 'a-text' },
              ...(drafts ? [{ label: 'النشر', cell: (r: Row) => <>{r.published ? 'منشور' : <em>مسودة</em>}{r.featured && '، مميّز'}</> }] : []),
            ]}
            actions={(r) => <Actions name={r.title} onEdit={() => edit(r.editor, state.reload)} onDelete={() => void remove(r.title, r.remove, state.reload)} />}
          />
        )}
      </Load>
    </Panel>
  )
}

export default function Content() {
  const { view, go } = useAdmin()
  const list = LISTS.find((l) => l.id === view) ?? LISTS[0]
  return (
    <div className="d-col">
      <Views label="نوع المحتوى" value={list.id} options={LISTS} onChange={(id) => go('content', id === LISTS[0].id ? undefined : id)} />
      <ContentList key={list.id} list={list} />
    </div>
  )
}
