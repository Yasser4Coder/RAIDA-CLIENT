import { useCallback, useState, type FormEvent } from 'react'
import { AreaField, TextField } from '../register/Form'
import { PhotoField, SaveBar, fullUrl, useDraft } from './form'
import { Panel, Portrait, TextLink } from './parts'
import type { AccountKind, TabId } from './nav'
import SafeImg from '../ui/SafeImg'
import { asArray } from '../../lib/normalize'
import { meApi } from '../../lib/catalog'
import type { Member } from '../../types/api'

const draftOf = (m: Member) => ({
  name: m.name || '', title: m.title || '', specialty: m.specialty || '', city: m.city || '',
  website: m.website || '', instagram: m.social?.instagram || '', linkedin: m.social?.linkedin || '',
  bio: m.bio || '', image: m.image || '', cover: m.cover || '',
})

/** The public profile: fields on one side, what visitors see on the other. */
export default function ProfileForm({ member, kind, onDirty, onSaved, onSelect }: {
  member: Member; kind: AccountKind; onDirty: (d: boolean) => void; onSaved: () => Promise<void>; onSelect: (id: TabId) => void
}) {
  const guest = kind === 'guest'
  const academy = kind === 'academy'
  const { draft, dirty, set, reset, commit } = useDraft(draftOf(member), onDirty)
  const [busy, setBusy] = useState(false)
  const [uploads, setUploads] = useState(0)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const onBusy = useCallback((b: boolean) => setUploads((n) => n + (b ? 1 : -1)), [])

  const save = async (e: FormEvent) => {
    e.preventDefault()
    const clean = {
      ...draft, name: draft.name.trim(), title: draft.title.trim(), specialty: draft.specialty.trim(), city: draft.city.trim(),
      bio: draft.bio.trim(), website: fullUrl(draft.website), instagram: fullUrl(draft.instagram), linkedin: fullUrl(draft.linkedin),
    }
    setBusy(true)
    setError(null)
    setSaved(false)
    try {
      await meApi.updateProfile(
        guest
          ? { name: clean.name, city: clean.city, image: clean.image || null }
          : {
              name: clean.name, title: clean.title, specialty: clean.specialty, city: clean.city,
              website: clean.website || null, bio: clean.bio || null, image: clean.image || null, cover: clean.cover || null,
              social: { ...member.social, instagram: clean.instagram, linkedin: clean.linkedin },
            },
      )
      commit(clean)
      setSaved(true)
      await onSaved()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذّر حفظ الملف')
    } finally {
      setBusy(false)
    }
  }

  const services = asArray<string>(member.services)
  const programs = asArray<string>(member.programs)

  return (
    <form onSubmit={(e) => void save(e)} className={guest ? 'd-narrow' : 'd-split d-edit'}>
      <div className="d-col">
        <Panel title="الصور">
          <div className="d-fields">
            <PhotoField label={academy ? 'شعار الأكاديمية أو صورتها' : 'صورتكِ'} hint="مربعة أو طولية، حتى 5MB." value={draft.image || null} name={draft.name} onChange={(v) => set('image', v ?? '')} onBusy={onBusy} />
            {!guest && <PhotoField wide label="صورة الغلاف" hint="أفقية، حتى 5MB." value={draft.cover || null} name={draft.name} onChange={(v) => set('cover', v ?? '')} onBusy={onBusy} />}
          </div>
        </Panel>
        <Panel title="المعلومات الأساسية">
          <div className="d-fields">
            <TextField label={academy ? 'اسم المؤسسة' : 'الاسم الكامل'} required minLength={2} maxLength={120} value={draft.name} onChange={(e) => set('name', e.target.value)} />
            <TextField label="المدينة" optional maxLength={100} value={draft.city} onChange={(e) => set('city', e.target.value)} />
            {!guest && (
              <>
                <TextField label="الصفة المهنية" optional maxLength={160} placeholder="مثال: مؤسسة مشروع" value={draft.title} onChange={(e) => set('title', e.target.value)} />
                <TextField label="التخصص" optional maxLength={160} value={draft.specialty} onChange={(e) => set('specialty', e.target.value)} />
                <AreaField className="d-full" label="النبذة" optional rows={7} maxLength={5000} placeholder={academy ? 'ماذا تقدّم المؤسسة، ولمن؟' : 'ماذا تفعلين، ولمن، وما الذي يميّز عملكِ؟'} value={draft.bio} onChange={(e) => set('bio', e.target.value)} />
              </>
            )}
          </div>
        </Panel>
        {!guest && (
          <Panel title="الروابط">
            <div className="d-fields d-three">
              <TextField label="الموقع الإلكتروني" optional dir="ltr" maxLength={500} placeholder="example.com" value={draft.website} onChange={(e) => set('website', e.target.value)} />
              <TextField label="Instagram" optional dir="ltr" maxLength={300} placeholder="instagram.com/…" value={draft.instagram} onChange={(e) => set('instagram', e.target.value)} />
              <TextField label="LinkedIn" optional dir="ltr" maxLength={300} placeholder="linkedin.com/in/…" value={draft.linkedin} onChange={(e) => set('linkedin', e.target.value)} />
            </div>
          </Panel>
        )}
        <SaveBar dirty={dirty} busy={busy || uploads > 0} saved={saved} error={error} onReset={reset} />
      </div>

      {!guest && (
        <aside className="d-preview">
          <p className="d-preview-k">كما يراه الزوار</p>
          <div className="d-panel">
            <div className="d-cover">{draft.cover && <SafeImg src={draft.cover} alt="" />}</div>
            <div className="d-body">
              <Portrait src={draft.image} name={draft.name} className="d-lift" />
              <h2 className="mt-3"><bdi>{draft.name || 'الاسم'}</bdi></h2>
              <p>{draft.title || <span className="text-muted">الصفة المهنية</span>}</p>
              <p className="text-muted">{[draft.specialty, draft.city].filter(Boolean).join('، ')}</p>
              <p className="d-bio">{draft.bio || 'تظهر نبذتكِ هنا.'}</p>
              <dl>
                <dt>الخدمات</dt>
                <dd>{services.length ? services.join('، ') : 'لا خدمات بعد'} <TextLink onClick={() => onSelect('services')}>عدّلي</TextLink></dd>
                {academy && <><dt>البرامج</dt><dd>{programs.length ? programs.join('، ') : 'لا برامج بعد'} <TextLink onClick={() => onSelect('programs')}>عدّلي</TextLink></dd></>}
              </dl>
            </div>
          </div>
          <p className="d-side-note">
            {member.isPublic === false ? 'ملفكِ مخفي عن الدليل.' : 'ملفكِ مفعّل للظهور في الدليل.'} <TextLink onClick={() => onSelect('settings')}>غيّري الظهور</TextLink>
          </p>
        </aside>
      )}
    </form>
  )
}
