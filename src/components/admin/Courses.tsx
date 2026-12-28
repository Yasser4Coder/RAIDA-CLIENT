import { useState } from 'react'
import { Plus } from 'lucide-react'
import Button from '../ui/Button'
import { Panel, Portrait } from '../dashboard/parts'
import { useAsyncData } from '../../hooks/useAsyncData'
import { adminApi } from '../../lib/catalog'
import { courseDate, courseStatus, formatDate, formatNumber } from '../../lib/format'
import type { CourseRegistration } from '../../types/api'
import { useAdmin } from './context'
import { Actions, Load, Nothing, Pager, Table, Views } from './ui'

const STATUS: Record<CourseRegistration['status'], string> = { new: 'جديدة', confirmed: 'مؤكدة', waitlist: 'قائمة الانتظار', canceled: 'ملغاة' }

export default function Courses() {
  const { view, go, edit, run, remove, newRegistrations } = useAdmin()
  const current = view === 'registrations' ? 'registrations' : 'courses'
  const [query, setQuery] = useState({ courseId: '', status: '', page: 1 })
  const courses = useAsyncData(() => adminApi.courses(), [])
  const regs = useAsyncData(
    () => adminApi.courseRegistrations({ page: query.page, limit: 20, courseId: query.courseId || undefined, status: query.status || undefined }),
    [query],
  )
  const reload = () => { courses.reload(); regs.reload() }

  return (
    <div className="d-col">
      <Views
        label="قسم الدورات" value={current} onChange={(id) => go('courses', id === 'courses' ? undefined : id)}
        options={[{ id: 'courses', label: 'الدورات' }, { id: 'registrations', label: 'التسجيلات', count: newRegistrations }]}
      />
      {current === 'courses' ? (
        <Panel title="إعلانات الدورات" note="لكل دورة صفحة تسجيل خاصة." flush action={<Button size="sm" onClick={() => edit({ kind: 'course' }, reload)}><Plus aria-hidden /> أضيفي دورة</Button>}>
          <Load state={courses}>
            {(items) => (
              <Table
                caption="الدورات" items={items} empty={<Nothing title="لا دورات بعد">أضيفي أول دورة لتظهر في صفحة البرامج.</Nothing>}
                columns={[
                  { label: 'الدورة', cell: (c) => <span className="a-who a-post"><Portrait src={c.image} name={c.title} /><span><strong>{c.title}</strong><small>{c.trainer}</small></span></span> },
                  { label: 'البداية', cell: (c) => { const d = courseDate(c); return d ? formatDate(d, false) : c.startDate || <span className="text-muted">غير محدّدة</span> } },
                  { label: 'المسجّلات', cell: (c) => <>{formatNumber(c.registrationCount ?? 0)}{c.capacity ? ` من ${formatNumber(c.capacity)}` : ''}</> },
                  {
                    label: 'التسجيل',
                    cell: (c) => courseStatus(c) === 'ended' ? <em>انتهت الدورة</em> : <em data-s={c.registrationOpen !== false ? 'done' : undefined}>{c.registrationOpen !== false ? 'مفتوح' : 'مغلق'}</em>,
                  },
                  { label: 'النشر', cell: (c) => c.isPublished !== false ? 'منشورة' : <em>مسودة</em> },
                ]}
                actions={(c) => <Actions name={c.title} href={c.isPublished !== false ? `/programs/${c.slug}` : undefined} onEdit={() => edit({ kind: 'course', item: c }, reload)} onDelete={() => void remove(`${c.title} وكل تسجيلاتها`, () => adminApi.deleteCourse(c.id), reload)} />}
              />
            )}
          </Load>
        </Panel>
      ) : (
        <Panel title="تسجيلات الدورات" note={regs.data?.meta ? `العدد: ${formatNumber(regs.data.meta.total)}` : undefined} flush>
          <div className="a-tools">
            <select className="f-input" aria-label="الدورة" value={query.courseId} onChange={(e) => setQuery((q) => ({ ...q, courseId: e.target.value, page: 1 }))}>
              <option value="">كل الدورات</option>
              {courses.data?.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
            <select className="f-input" aria-label="الحالة" value={query.status} onChange={(e) => setQuery((q) => ({ ...q, status: e.target.value, page: 1 }))}>
              <option value="">كل الحالات</option>
              {Object.entries(STATUS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select>
          </div>
          <Load state={regs}>
            {({ data, meta }) => (
              <>
                <Table
                  caption="تسجيلات الدورات" items={data} empty={<Nothing title={query.courseId || query.status ? 'لا تسجيلات بهذه التصفية' : 'لا تسجيلات بعد'} />}
                  columns={[
                    { label: 'المسجّلة', cell: (r) => <span className="a-stack"><strong><bdi>{r.name}</bdi></strong><a href={`mailto:${r.email}`} dir="ltr">{r.email}</a>{r.phone && <a href={`tel:${r.phone}`} dir="ltr">{r.phone}</a>}</span> },
                    { label: 'الدورة', cell: (r) => <span className="a-stack"><span>{r.courseTitle || r.courseSlug}</span>{r.notes && <small>{r.notes}</small>}</span>, className: 'a-text' },
                    { label: 'التاريخ', cell: (r) => r.createdAt ? <span className="whitespace-nowrap">{formatDate(new Date(r.createdAt), false)}</span> : '' },
                    {
                      label: 'الحالة',
                      cell: (r) => (
                        <select className="f-input a-status" data-s={r.status} aria-label={`حالة تسجيل ${r.name}`} value={r.status} onChange={(e) => void run(() => adminApi.updateCourseRegistrationStatus(r.id, e.target.value), 'تغيّرت الحالة').then((ok) => ok && reload())}>
                          {Object.entries(STATUS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                        </select>
                      ),
                    },
                  ]}
                  actions={(r) => <Actions name={`تسجيل ${r.name}`} onDelete={() => void remove(`تسجيل ${r.name}`, () => adminApi.deleteCourseRegistration(r.id), reload)} />}
                />
                <Pager meta={meta} page={query.page} onPage={(page) => setQuery((q) => ({ ...q, page }))} />
              </>
            )}
          </Load>
        </Panel>
      )}
    </div>
  )
}
