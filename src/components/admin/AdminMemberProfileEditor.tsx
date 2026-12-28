import { useCallback, useState, type FormEvent, type ReactNode } from 'react'
import { KeyRound, Trash2 } from 'lucide-react'
import Button from '../ui/Button'
import { AreaField, SelectField, TextField } from '../register/Form'
import { PhotoField, SaveBar, fullUrl, useDraft } from '../dashboard/form'
import { adminApi } from '../../lib/catalog'
import { MEMBERSHIP_STATUS_LABELS, PLAN_LABELS, ROLE_LABELS, isStaffRole } from '../../lib/plans'
import type { AdminUser } from '../../types/api'
import { useAdmin } from './context'
import { errorText } from './errors'
import { canManage } from './rank'
import { Sheet } from './ui'

const draftOf = (u: AdminUser) => ({
  role: u.role, plan: u.plan || '', membership_status: u.membershipStatus || 'none', is_active: u.isActive !== false,
  name: u.profile?.name || '', phone: u.profile?.phone || '', title: u.profile?.title || '', specialty: u.profile?.specialty || '',
  city: u.profile?.city || '', wilaya: u.profile?.wilaya || '', category: u.profile?.category || '', bio: u.profile?.bio || '',
  website: u.profile?.website || '', instagram: u.profile?.social?.instagram || '', linkedin: u.profile?.social?.linkedin || '',
  image: u.profile?.image || '', cover: u.profile?.cover || '',
})
type Draft = ReturnType<typeof draftOf>

const passwordProblem = (v: string, again: string) =>
  v.length < 10 ? 'كلمة المرور 10 أحرف على الأقل'
  : !/\p{L}/u.test(v) ? 'أضيفي حرفًا واحدًا على الأقل'
  : !/[0-9]/.test(v) ? 'أضيفي رقمًا واحدًا على الأقل'
  : v !== again ? 'كلمتا المرور غير متطابقتين'
  : null

/** One account: membership first, because that is what staff open it for. */
export default function AdminMemberProfileEditor({ user, toast, onClose, onSaved }: {
  user: AdminUser; toast?: ReactNode; onClose: () => void; onSaved: () => void
}) {
  const { me, finance, run, remove } = useAdmin()
  const [live, setLive] = useState(user)
  const [unsaved, setUnsaved] = useState(false)
  const { draft, dirty, set, reset, commit } = useDraft<Draft>(draftOf(live), setUnsaved)
  const [busy, setBusy] = useState(false)
  const [uploads, setUploads] = useState(0)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [password, setPassword] = useState({ value: '', again: '' })
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const onBusy = useCallback((b: boolean) => setUploads((n) => n + (b ? 1 : -1)), [])

  const self = me.id === live.id
  const editable = self || canManage(me.role, live.role)
  const staff = isStaffRole(live.role)
  const guest = draft.role === 'guest'
  const name = live.profile?.name || live.email
  const roles = ['guest', 'member', ...(finance ? ['worker'] : []), ...(me.role === 'super_admin' ? ['admin'] : [])]
  const bind = (k: keyof Draft) => ({ value: String(draft[k]), onChange: (e: { target: { value: string } }) => set(k, e.target.value) })

  const save = async (e: FormEvent) => {
    e.preventDefault()
    setSaved(false)
    if (draft.role === 'member' && !draft.plan) return setError('اختاري خطة العضوية أولًا')
    const next: Draft = { ...draft, website: fullUrl(draft.website), instagram: fullUrl(draft.instagram), linkedin: fullUrl(draft.linkedin) }
    const before = draftOf(live)
    // Only what changed is sent, so saving a phone number never touches the membership.
    const changes: Record<string, unknown> = {}
    for (const key of Object.keys(next) as (keyof Draft)[]) {
      if (next[key] === before[key] || key === 'instagram' || key === 'linkedin') continue
      const value = next[key]
      changes[key] = typeof value !== 'string' ? value
        : ['image', 'cover', 'website', 'bio', 'plan'].includes(key) ? value.trim() || null
        : value.trim()
    }
    if (next.instagram !== before.instagram || next.linkedin !== before.linkedin)
      changes.social = { ...live.profile?.social, instagram: next.instagram, linkedin: next.linkedin }

    setBusy(true)
    setError(null)
    try {
      const updated = await adminApi.updateUser(live.id, changes)
      setLive(updated)
      commit(draftOf(updated))
      setSaved(true)
      onSaved()
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  const savePassword = async () => {
    const problem = passwordProblem(password.value, password.again)
    setPasswordError(problem)
    if (problem) return
    if (await run(() => adminApi.updateUser(live.id, { password: password.value }), `تغيّرت كلمة مرور ${name}`)) setPassword({ value: '', again: '' })
  }

  return (
    <Sheet wide title={name} note={<bdi dir="ltr">{live.email}</bdi>} dirty={unsaved || Boolean(password.value)} onClose={onClose}>
      <form onSubmit={(e) => void save(e)}>
        <div className="a-sheet-body">
          {!editable && <p className="a-note">هذا الحساب بدور مساوٍ لدوركِ أو أعلى، فيمكنكِ الاطلاع عليه دون تعديله.</p>}
          <fieldset disabled={!editable} className="a-sections">
            <section>
              <h3>العضوية والصلاحية</h3>
              <div className="d-fields">
                <SelectField label="الدور" disabled={staff} {...bind('role')}>
                  {(staff ? [live.role] : roles).map((r) => <option key={r} value={r}>{ROLE_LABELS[r] || r}</option>)}
                </SelectField>
                {!staff && (
                  <>
                    <SelectField label="حالة العضوية" disabled={draft.role !== 'member'} {...bind('membership_status')}>
                      {Object.entries(MEMBERSHIP_STATUS_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                    </SelectField>
                    <SelectField label="الخطة" className="d-full" disabled={draft.role !== 'member'} {...bind('plan')}>
                      <option value="">بلا خطة</option>
                      {Object.entries(PLAN_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                    </SelectField>
                  </>
                )}
              </div>
              {!self && (
                <div className="a-checks"><label><input type="checkbox" checked={draft.is_active} onChange={(e) => set('is_active', e.target.checked)} /> الحساب نشط</label></div>
              )}
            </section>

            <section>
              <h3>معلومات الملف</h3>
              <div className="d-fields">
                <TextField label="الاسم" required minLength={2} maxLength={120} {...bind('name')} />
                <TextField label="الهاتف" optional type="tel" maxLength={40} {...bind('phone')} />
                <TextField label="المدينة" optional maxLength={100} {...bind('city')} />
                <TextField label="الولاية" optional maxLength={100} {...bind('wilaya')} />
                {!guest && (
                  <>
                    <TextField label="الصفة المهنية" optional maxLength={160} {...bind('title')} />
                    <TextField label="التخصص" optional maxLength={160} {...bind('specialty')} />
                    <TextField label="التصنيف" optional maxLength={100} {...bind('category')} />
                    <TextField label="الموقع الإلكتروني" optional dir="ltr" maxLength={500} {...bind('website')} />
                    <TextField label="Instagram" optional dir="ltr" maxLength={300} {...bind('instagram')} />
                    <TextField label="LinkedIn" optional dir="ltr" maxLength={300} {...bind('linkedin')} />
                    <AreaField label="النبذة" optional className="d-full" rows={5} maxLength={5000} {...bind('bio')} />
                  </>
                )}
              </div>
            </section>

            <section>
              <h3>الصور</h3>
              <div className="d-fields">
                <PhotoField label="صورة الملف" hint="حتى 5MB." name={draft.name} value={draft.image || null} onChange={(v) => set('image', v ?? '')} onBusy={onBusy} />
                {!guest && <PhotoField wide label="صورة الغلاف" hint="أفقية، حتى 5MB." name={draft.name} value={draft.cover || null} onChange={(v) => set('cover', v ?? '')} onBusy={onBusy} />}
              </div>
            </section>

            <section>
              <h3><KeyRound aria-hidden /> كلمة المرور</h3>
              <p className="a-hint">10 أحرف على الأقل، فيها حرف ورقم. يخرج الحساب من أجهزته بعد التغيير.</p>
              <div className="d-fields mt-3">
                <TextField label="كلمة المرور الجديدة" type="password" autoComplete="new-password" dir="ltr" value={password.value} onChange={(e) => setPassword((p) => ({ ...p, value: e.target.value }))} />
                <TextField label="أعيدي كتابتها" type="password" autoComplete="new-password" dir="ltr" value={password.again} onChange={(e) => setPassword((p) => ({ ...p, again: e.target.value }))} />
              </div>
              {passwordError && <p role="alert" className="f-error mt-2">{passwordError}</p>}
              <Button size="sm" variant="outline" className="mt-3" disabled={!password.value} onClick={() => void savePassword()}>غيّري كلمة المرور</Button>
            </section>

            {!self && (
              <section>
                <h3>حذف الحساب</h3>
                <p className="a-hint">يُحذف الملف من الدليل نهائيًا. لإيقافه مؤقتًا، ألغي «الحساب نشط» بدل الحذف.</p>
                <Button size="sm" variant="outline" className="a-danger mt-3" onClick={() => void remove(name, () => adminApi.deleteUser(live.id), () => { onSaved(); onClose() })}>
                  <Trash2 aria-hidden /> احذفي الحساب
                </Button>
              </section>
            )}
          </fieldset>
        </div>
        {editable && <footer><SaveBar dirty={dirty} busy={busy || uploads > 0} saved={saved} error={error} onReset={() => { reset(); setError(null) }} /></footer>}
      </form>
      {toast}
    </Sheet>
  )
}
