import { useCallback, useState, type FormEvent } from 'react'
import SafeImg from '../ui/SafeImg'
import { AreaField, TextField } from '../register/Form'
import { PhotoField, SaveBar, TagsField, useDraft } from './form'
import { Panel, Portrait, TextLink } from './parts'
import { meApi } from '../../lib/catalog'
import { asArray } from '../../lib/normalize'
import type { Brand } from '../../types/api'

const draftOf = (b: Brand | null) => ({
  name: b?.name ?? '', category: b?.category ?? '', description: b?.description ?? '', story: b?.story ?? '',
  logo: b?.logo ?? null, cover: b?.cover ?? null,
  products: asArray<string>(b?.products), services: asArray<string>(b?.services), news: asArray<string>(b?.news),
})

/** One brand page per business membership. */
export default function MemberBrandEditor({ brand, onDirty, onSaved }: {
  brand: Brand | null; onDirty: (d: boolean) => void; onSaved: () => Promise<void>
}) {
  const { draft, dirty, set, reset, commit } = useDraft(draftOf(brand), onDirty)
  const [busy, setBusy] = useState(false)
  const [uploads, setUploads] = useState(0)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const onBusy = useCallback((b: boolean) => setUploads((n) => n + (b ? 1 : -1)), [])

  const save = async (e: FormEvent) => {
    e.preventDefault()
    const clean = { ...draft, name: draft.name.trim(), category: draft.category.trim(), description: draft.description.trim(), story: draft.story.trim() }
    setSaved(false)
    if (clean.name.length < 2 || clean.category.length < 2) return setError('الاسم والتصنيف مطلوبان، حرفان على الأقل')
    if (clean.description.length < 10) return setError('اكتبي وصفًا من 10 أحرف على الأقل')
    setBusy(true)
    setError(null)
    try {
      const payload = { ...clean, story: clean.story || null }
      if (brand?.id) await meApi.updateBrand(brand.id, payload)
      else await meApi.createBrand(payload)
      commit(clean)
      setSaved(true)
      await onSaved()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذّر حفظ العلامة')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={(e) => void save(e)} className="d-split d-edit">
      <div className="d-col">
        <Panel title="هوية العلامة">
          <div className="d-fields">
            <PhotoField label="الشعار" hint="يظهر في دليل العلامات." value={draft.logo} name={draft.name} onChange={(v) => set('logo', v)} onBusy={onBusy} />
            <PhotoField wide label="صورة الغلاف" hint="أفقية، حتى 5MB." value={draft.cover} name={draft.name} onChange={(v) => set('cover', v)} onBusy={onBusy} />
            <TextField label="اسم العلامة" required minLength={2} maxLength={160} value={draft.name} onChange={(e) => set('name', e.target.value)} />
            <TextField label="التصنيف" required minLength={2} maxLength={120} placeholder="مثال: تجميل، أغذية، خدمات رقمية" value={draft.category} onChange={(e) => set('category', e.target.value)} />
          </div>
        </Panel>
        <Panel title="التعريف">
          <div className="d-fields">
            <AreaField className="d-full" label="وصف مختصر" required rows={3} maxLength={5000} placeholder="جملتان توضحان ما تقدّمه العلامة ولمن" value={draft.description} onChange={(e) => set('description', e.target.value)} />
            <AreaField className="d-full" label="قصة العلامة" optional rows={6} maxLength={8000} placeholder="من أين بدأتِ، وما الذي يميّز ما تقدّمينه؟" value={draft.story} onChange={(e) => set('story', e.target.value)} />
          </div>
        </Panel>
        <Panel title="ما تقدّمينه">
          <div className="d-fields">
            <TagsField label="المنتجات" max={200} placeholder="اسم المنتج" items={draft.products} onChange={(v) => set('products', v)} />
            <TagsField label="الخدمات" max={200} placeholder="اسم الخدمة" items={draft.services} onChange={(v) => set('services', v)} />
            <div className="d-full"><TagsField label="أخبار قصيرة (اختياري)" max={300} placeholder="خبر أو تحديث" items={draft.news} onChange={(v) => set('news', v)} /></div>
          </div>
        </Panel>
        <SaveBar dirty={dirty} busy={busy || uploads > 0} saved={saved} error={error} onReset={reset} label={brand ? 'احفظي التعديلات' : 'أنشئي صفحة العلامة'}>
          {!brand && <p className="text-muted">علامة واحدة لكل عضوية، ويمكنكِ تعديلها متى شئتِ.</p>}
        </SaveBar>
      </div>
      <aside className="d-preview">
        <p className="d-preview-k">كما تظهر العلامة</p>
        <div className="d-panel">
          <div className="d-cover">{draft.cover && <SafeImg src={draft.cover} alt="" />}</div>
          <div className="d-body">
            <Portrait src={draft.logo} name={draft.name} className="d-lift" />
            <h2 className="mt-3"><bdi>{draft.name || 'اسم العلامة'}</bdi></h2>
            <p className="text-muted">{draft.category || 'التصنيف'}</p>
            <p className="d-bio">{draft.description || 'يظهر الوصف هنا.'}</p>
          </div>
        </div>
        {brand?.id && <p className="d-side-note"><TextLink to={`/brands/${brand.id}`}>افتحي الصفحة العامة</TextLink></p>}
      </aside>
    </form>
  )
}
