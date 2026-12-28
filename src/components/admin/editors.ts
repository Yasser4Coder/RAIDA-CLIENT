import { adminApi } from '../../lib/catalog'
import { MEMBERSHIP_STATUS_LABELS, PLAN_LABELS } from '../../lib/plans'
import type { AdminField } from './AdminEditor'
import type {
  Announcement, Brand, CmsOpportunity, CmsProgram, CommunityCard, CourseAnnouncement, EventItem,
  Partner, PartnershipTier, PlatformStat, PricingPlan, ServiceCategory, SuccessStory,
} from '../../types/api'

export type Editor =
  | { kind: 'user' }
  | { kind: 'brand'; item?: Brand; members: { value: string; label: string }[] }
  | { kind: 'event'; item?: EventItem }
  | { kind: 'partner'; item?: Partner }
  | { kind: 'tier'; item?: PartnershipTier }
  | { kind: 'plan'; item?: PricingPlan }
  | { kind: 'story'; item?: SuccessStory }
  | { kind: 'card'; item?: CommunityCard }
  | { kind: 'stat'; item?: PlatformStat }
  | { kind: 'category'; item?: ServiceCategory }
  | { kind: 'program'; item?: CmsProgram }
  | { kind: 'opportunity'; item?: CmsOpportunity }
  | { kind: 'announcement'; item?: Announcement }
  | { kind: 'course'; item?: CourseAnnouncement }

type Config = {
  title: string
  fields: AdminField[]
  initial: Record<string, unknown>
  submit: (values: Record<string, unknown>) => Promise<unknown>
}

/** Fields the server accepts as empty. Emptying any other field leaves its saved value alone. */
const CLEARABLE: Partial<Record<Editor['kind'], string[]>> = {
  brand: ['story', 'logo', 'cover'],
  event: ['image', 'registration_url', 'capacity'],
  partner: ['logo', 'website'],
  story: ['image'],
  program: ['number', 'description', 'trainer', 'duration', 'mode', 'level', 'member_price', 'public_price', 'field', 'month'],
  opportunity: ['deadline', 'apply_url'],
  announcement: ['excerpt', 'source', 'image'],
  course: ['summary', 'description', 'trainer', 'duration', 'mode', 'location', 'start_date', 'end_date', 'price', 'member_price', 'field', 'capacity', 'image'],
}

export function editorConfig(editor: Editor, finance: boolean, superAdmin: boolean): Config {
  const config = build(editor, finance, superAdmin)
  const clearable = CLEARABLE[editor.kind] ?? []
  return { ...config, fields: config.fields.map((f) => ({ ...f, clearable: clearable.includes(f.name) })) }
}

function build(editor: Editor, finance: boolean, superAdmin: boolean): Config {
  const memberOptions = editor.kind === 'brand' ? editor.members : []

  const userFields: AdminField[] = [
          { name: 'email', label: 'البريد الإلكتروني', type: 'email' as const, required: true },
          { name: 'password', label: 'كلمة المرور', type: 'password' as const, required: true, hint: '10 أحرف على الأقل' },
    { name: 'name', label: 'الاسم', required: true },
    { name: 'phone', label: 'رقم الهاتف', required: true },
    { name: 'title', label: 'المسمى' },
    { name: 'specialty', label: 'التخصص' },
    { name: 'city', label: 'المدينة' },
    { name: 'wilaya', label: 'الولاية' },
    { name: 'category', label: 'التصنيف' },
    { name: 'image', label: 'صورة الملف', type: 'image' },
    { name: 'cover', label: 'صورة الغلاف', type: 'image' },
          {
            name: 'role',
            label: 'الدور',
            type: 'select' as const,
            options: [
              { value: 'guest', label: 'زائرة' },
              { value: 'member', label: 'عضوة' },
              ...(finance ? [{ value: 'worker', label: 'موظفة' }] : []),
              ...(superAdmin ? [{ value: 'admin', label: 'مديرة' }] : []),
            ],
          },
    {
      name: 'plan',
      label: 'الخطة',
      type: 'select',
      hint: 'مطلوبة للعضوات فقط.',
      options: [
        { value: 'BUSINESS', label: PLAN_LABELS.BUSINESS },
        { value: 'EXPERT', label: PLAN_LABELS.EXPERT },
        { value: 'ACADEMY', label: PLAN_LABELS.ACADEMY },
      ],
    },
    {
      name: 'membership_status',
      label: 'حالة العضوية',
      type: 'select',
      hint: 'للعضوات فقط. إن تُركت فارغة تُقبل العضوية مباشرة.',
      options: [
        { value: 'none', label: MEMBERSHIP_STATUS_LABELS.none },
        { value: 'pending', label: MEMBERSHIP_STATUS_LABELS.pending },
        { value: 'approved', label: MEMBERSHIP_STATUS_LABELS.approved },
        { value: 'rejected', label: MEMBERSHIP_STATUS_LABELS.rejected },
      ],
    },
    { name: 'is_active', label: 'الحساب نشط', type: 'toggle' },
  ]

  const brandFields: AdminField[] = [
    { name: 'name', label: 'اسم العلامة', required: true },
    { name: 'category', label: 'التصنيف', required: true },
    { name: 'description', label: 'الوصف', type: 'textarea', required: true },
    { name: 'story', label: 'القصة', type: 'textarea' },
    { name: 'logo', label: 'الشعار', type: 'image' },
    { name: 'cover', label: 'الغلاف', type: 'image' },
    { name: 'products', label: 'المنتجات', type: 'lines', hint: 'سطر لكل عنصر.' },
    { name: 'services', label: 'الخدمات', type: 'lines', hint: 'سطر لكل عنصر.' },
    { name: 'founder_id', label: 'المؤسسة', type: 'select', options: memberOptions },
    { name: 'is_active', label: 'نشطة', type: 'toggle' },
  ]

  const eventFields: AdminField[] = [
    { name: 'title', label: 'العنوان', required: true },
    { name: 'date', label: 'التاريخ', required: true, hint: 'مثال: 15 جانفي 2027' },
    { name: 'time', label: 'الوقت' },
    { name: 'location', label: 'المكان', required: true },
    { name: 'category', label: 'التصنيف', required: true },
    ...(finance ? [{ name: 'price', label: 'السعر' } as AdminField] : []),
    { name: 'capacity', label: 'السعة', type: 'number' },
    { name: 'image', label: 'صورة الفعالية', type: 'image' },
    { name: 'registration_url', label: 'رابط منصة التسجيل' },
    { name: 'description', label: 'الوصف', type: 'textarea', required: true },
    { name: 'is_published', label: 'منشورة', type: 'toggle' },
  ]

  const partnerFields: AdminField[] = [
    { name: 'name', label: 'الاسم', required: true },
    { name: 'type', label: 'النوع', required: true },
    { name: 'logo', label: 'الشعار', type: 'image' },
    { name: 'website', label: 'الموقع' },
    { name: 'is_active', label: 'نشط', type: 'toggle' },
  ]

  const tierFields: AdminField[] = [
    { name: 'name', label: 'الاسم (EN)', required: true },
    { name: 'name_ar', label: 'الاسم بالعربية', required: true },
    { name: 'description', label: 'الوصف', type: 'textarea', required: true },
    { name: 'benefits', label: 'المزايا', type: 'lines', hint: 'سطر لكل عنصر.' },
    { name: 'color', label: 'اللون' },
    { name: 'sort_order', label: 'الترتيب', type: 'number' },
  ]

  const planFields = (creating: boolean): AdminField[] => [
    ...(creating
      ? [
          {
            name: 'name',
            label: 'مفتاح الخطة',
            type: 'select' as const,
            required: true,
            options: [
              { value: 'BUSINESS', label: PLAN_LABELS.BUSINESS },
              { value: 'EXPERT', label: PLAN_LABELS.EXPERT },
              { value: 'ACADEMY', label: PLAN_LABELS.ACADEMY },
            ],
          },
        ]
      : []),
    { name: 'name_ar', label: 'الاسم بالعربية', required: true },
    ...(finance
      ? ([
          { name: 'price', label: 'سعر الإطلاق / الحالي', required: true },
          { name: 'original_price', label: 'السعر الأصلي' },
          { name: 'launch_price', label: 'سعر الإطلاق' },
          { name: 'launch_savings', label: 'قيمة التوفير' },
        ] as AdminField[])
      : []),
    { name: 'period', label: 'الفترة', required: true },
    { name: 'description', label: 'الوصف', type: 'textarea', required: true },
    { name: 'features', label: 'المزايا', type: 'lines', hint: 'سطر لكل عنصر.' },
    { name: 'cta', label: 'نص الزر', required: true },
    { name: 'highlighted', label: 'خطة مميزة', type: 'toggle' },
    { name: 'grants_access', label: 'تمنح دخول لوحة العضوة', type: 'toggle' },
    { name: 'is_active', label: 'ظاهرة في الموقع', type: 'toggle' },
  ]

  const programFields: AdminField[] = [
    {
      name: 'kind',
      label: 'النوع',
      type: 'select',
      options: [
        { value: 'annual', label: 'سنوي' },
        { value: 'specialized', label: 'متخصص' },
      ],
    },
    { name: 'number', label: 'الرقم' },
    { name: 'title', label: 'العنوان', required: true },
    { name: 'description', label: 'الوصف', type: 'textarea' },
    { name: 'trainer', label: 'المدربة' },
    { name: 'duration', label: 'المدة' },
    { name: 'mode', label: 'النمط' },
    { name: 'level', label: 'المستوى' },
    ...(finance
      ? ([
          { name: 'member_price', label: 'سعر العضوات' },
          { name: 'public_price', label: 'السعر العام' },
        ] as AdminField[])
      : []),
    { name: 'field', label: 'المجال' },
    { name: 'month', label: 'الشهر' },
    { name: 'sort_order', label: 'الترتيب', type: 'number' },
    { name: 'is_published', label: 'منشور', type: 'toggle' },
  ]

  const opportunityFields: AdminField[] = [
    { name: 'type', label: 'النوع', required: true },
    { name: 'title', label: 'العنوان', required: true },
    { name: 'description', label: 'الوصف', type: 'textarea', required: true },
    { name: 'deadline', label: 'آخر أجل', type: 'date' },
    { name: 'apply_url', label: 'رابط التقديم' },
    { name: 'sort_order', label: 'الترتيب', type: 'number' },
    { name: 'is_published', label: 'منشور', type: 'toggle' },
  ]

  const announcementFields: AdminField[] = [
    { name: 'title', label: 'العنوان', required: true },
    { name: 'excerpt', label: 'المقتطف', type: 'textarea' },
    { name: 'body', label: 'نص الإعلان', type: 'textarea', required: true },
    { name: 'category', label: 'التصنيف', required: true },
    { name: 'source', label: 'المصدر' },
    { name: 'image', label: 'صورة الإعلان', type: 'image' },
    { name: 'published_at', label: 'تاريخ النشر', type: 'date' },
    { name: 'sort_order', label: 'الترتيب', type: 'number' },
    { name: 'featured', label: 'مميز', type: 'toggle' },
    { name: 'is_published', label: 'منشور', type: 'toggle' },
  ]

  const courseFields: AdminField[] = [
    { name: 'title', label: 'عنوان الدورة', required: true },
    { name: 'slug', label: 'رابط الصفحة', hint: 'يُنشأ تلقائيًا إن تركتِه فارغًا.' },
    { name: 'summary', label: 'ملخص قصير', type: 'textarea' },
    { name: 'description', label: 'الوصف التفصيلي', type: 'textarea' },
    { name: 'trainer', label: 'المدربة' },
    { name: 'duration', label: 'المدة' },
    { name: 'mode', label: 'النمط (حضوري / أونلاين)' },
    { name: 'location', label: 'المكان' },
    { name: 'start_date', label: 'تاريخ البداية', hint: 'مثال: 15 جانفي 2027' },
    { name: 'end_date', label: 'تاريخ النهاية' },
    { name: 'price', label: 'السعر للعامة' },
    { name: 'member_price', label: 'سعر الأعضاء' },
    { name: 'field', label: 'المجال' },
    { name: 'capacity', label: 'السعة', type: 'number' },
    {
      name: 'image',
      label: 'صورة الدورة',
      type: 'image',
      aspectRatio: '4 / 5',
      hint: 'أبعاد منشور إنستغرام: 1080×1350 بكسل (نسبة 4:5)',
    },
    { name: 'sort_order', label: 'الترتيب', type: 'number' },
    { name: 'registration_open', label: 'التسجيل مفتوح', type: 'toggle' },
    { name: 'is_published', label: 'منشور', type: 'toggle' },
  ]

  const storyFields: AdminField[] = [
    { name: 'title', label: 'العنوان', required: true },
    { name: 'excerpt', label: 'المقتطف', type: 'textarea', required: true },
    { name: 'author', label: 'الكاتبة', required: true },
    { name: 'category', label: 'التصنيف', required: true },
    { name: 'image', label: 'صورة القصة', type: 'image' },
    { name: 'featured', label: 'مميزة', type: 'toggle' },
    { name: 'is_published', label: 'منشورة', type: 'toggle' },
  ]

  const cardFields: AdminField[] = [
    { name: 'title', label: 'العنوان', required: true },
    { name: 'description', label: 'الوصف', type: 'textarea', required: true },
    { name: 'icon', label: 'الأيقونة', required: true },
    { name: 'color', label: 'اللون', required: true },
    { name: 'sort_order', label: 'الترتيب', type: 'number' },
  ]

  const statFields: AdminField[] = [
    { name: 'label', label: 'التسمية', required: true },
    { name: 'value', label: 'القيمة', type: 'number', required: true },
    { name: 'suffix', label: 'اللاحقة' },
    { name: 'sort_order', label: 'الترتيب', type: 'number' },
  ]

  const categoryFields: AdminField[] = [
    { name: 'name', label: 'الاسم', required: true },
    { name: 'icon', label: 'الأيقونة', required: true },
    { name: 'count', label: 'العدد', type: 'number' },
    { name: 'sort_order', label: 'الترتيب', type: 'number' },
  ]

  if (editor.kind === 'user') {
    return {
      title: 'إضافة حساب',
      fields: userFields,
      initial: { role: 'guest', plan: '', is_active: true },
      submit: (values) => adminApi.createUser(values),
    }
  }
  if (editor.kind === 'brand') {
    return {
      title: editor.item ? 'تعديل علامة' : 'إضافة علامة',
      fields: brandFields,
      initial: editor.item
        ? { ...editor.item, founder_id: editor.item.founderId, is_active: editor.item.isActive !== false }
        : { is_active: true },
      submit: (values: Record<string, unknown>) =>
        editor.item ? adminApi.updateBrand(editor.item.id, values) : adminApi.createBrand(values),
    }
  }
  if (editor.kind === 'event') {
    return {
      title: editor.item ? 'تعديل فعالية' : 'إنشاء فعالية',
      fields: eventFields,
      initial: editor.item
        ? {
            ...editor.item,
            is_published: editor.item.isPublished !== false,
            registration_url: editor.item.registrationUrl || '',
          }
        : { is_published: true },
      submit: (values: Record<string, unknown>) =>
        editor.item ? adminApi.updateEvent(editor.item.id, values) : adminApi.createEvent(values),
    }
  }
  if (editor.kind === 'partner') {
    return {
      title: editor.item ? 'تعديل شريك' : 'إضافة شريك',
      fields: partnerFields,
      initial: editor.item ? { ...editor.item, is_active: editor.item.isActive !== false } : { is_active: true },
      submit: (values: Record<string, unknown>) =>
        adminApi.upsertPartner(editor.item ? { id: editor.item.id, ...values } : values),
    }
  }
  if (editor.kind === 'tier') {
    return {
      title: editor.item ? 'تعديل مستوى شراكة' : 'إضافة مستوى شراكة',
      fields: tierFields,
      initial: editor.item
        ? { ...editor.item, name_ar: editor.item.nameAr, sort_order: editor.item.sortOrder }
        : {},
      submit: (values: Record<string, unknown>) =>
        adminApi.upsertTier(editor.item ? { id: editor.item.id, ...values } : values),
    }
  }
  if (editor.kind === 'plan') {
    const creating = !editor.item
    return {
      title: creating
        ? 'إضافة خطة عضوية'
        : `تعديل خطة ${PLAN_LABELS[editor.item?.name || ''] || editor.item?.name}`,
      fields: planFields(creating),
      initial: editor.item
        ? {
            name_ar: editor.item.nameAr,
            price: editor.item.price,
            original_price: editor.item.originalPrice || '',
            launch_price: editor.item.launchPrice || '',
            launch_savings: editor.item.launchSavings || '',
            period: editor.item.period,
            description: editor.item.description,
            features: editor.item.features,
            cta: editor.item.cta,
            highlighted: editor.item.highlighted,
            grants_access: editor.item.grantsAccess !== false,
            is_active: editor.item.isActive !== false,
          }
        : {
            name: 'BUSINESS',
            period: 'السنة',
            cta: 'اطلبي العضوية',
            highlighted: false,
            grants_access: true,
            is_active: true,
          },
      submit: (values: Record<string, unknown>) =>
        creating ? adminApi.createPlan(values) : adminApi.updatePlan(editor.item!.id, values),
    }
  }
  if (editor.kind === 'story') {
    return {
      title: editor.item ? 'تعديل قصة نجاح' : 'إضافة قصة نجاح',
      fields: storyFields,
      initial: editor.item
        ? { ...editor.item, is_published: editor.item.isPublished !== false }
        : { featured: false, is_published: true },
      submit: (values: Record<string, unknown>) =>
        adminApi.upsertStory(editor.item ? { id: editor.item.id, ...values } : values),
    }
  }
  if (editor.kind === 'card') {
    return {
      title: editor.item ? 'تعديل بطاقة مجتمع' : 'إضافة بطاقة مجتمع',
      fields: cardFields,
      initial: editor.item ? { ...editor.item, sort_order: editor.item.sortOrder } : {},
      submit: (values: Record<string, unknown>) =>
        adminApi.upsertCommunityCard(editor.item ? { id: editor.item.id, ...values } : values),
    }
  }
  if (editor.kind === 'stat') {
    return {
      title: editor.item ? 'تعديل إحصائية' : 'إضافة إحصائية',
      fields: statFields,
      initial: editor.item ? { ...editor.item, sort_order: editor.item.sortOrder } : {},
      submit: (values: Record<string, unknown>) =>
        adminApi.upsertStat(editor.item ? { id: editor.item.id, ...values } : values),
    }
  }
  if (editor.kind === 'program') {
    return {
      title: editor.item ? 'تعديل برنامج' : 'إضافة برنامج',
      fields: programFields,
      initial: editor.item
        ? {
            ...editor.item,
            member_price: editor.item.memberPrice,
            public_price: editor.item.publicPrice,
            sort_order: editor.item.sortOrder,
            is_published: editor.item.isPublished !== false,
          }
        : { kind: 'specialized', is_published: true },
      submit: (values: Record<string, unknown>) =>
        adminApi.upsertProgram(editor.item ? { id: editor.item.id, ...values } : values),
    }
  }
  if (editor.kind === 'opportunity') {
    return {
      title: editor.item ? 'تعديل فرصة' : 'إضافة فرصة',
      fields: opportunityFields,
      initial: editor.item
        ? {
            ...editor.item,
            apply_url: editor.item.applyUrl,
            sort_order: editor.item.sortOrder,
            is_published: editor.item.isPublished !== false,
          }
        : { is_published: true },
      submit: (values: Record<string, unknown>) =>
        adminApi.upsertOpportunity(editor.item ? { id: editor.item.id, ...values } : values),
    }
  }
  if (editor.kind === 'announcement') {
    return {
      title: editor.item ? 'تعديل إعلان' : 'إضافة إعلان',
      fields: announcementFields,
      initial: editor.item
        ? {
            ...editor.item,
            published_at: editor.item.publishedAt,
            sort_order: editor.item.sortOrder,
            is_published: editor.item.isPublished !== false,
          }
        : {
            category: 'إعلان',
            featured: false,
            is_published: true,
            published_at: new Date().toISOString().slice(0, 10),
          },
      submit: (values: Record<string, unknown>) =>
        adminApi.upsertAnnouncement(editor.item ? { id: editor.item.id, ...values } : values),
    }
  }
  if (editor.kind === 'course') {
    return {
      title: editor.item ? 'تعديل دورة' : 'إعلان دورة جديدة',
      fields: courseFields,
      initial: editor.item
        ? {
            title: editor.item.title,
            slug: editor.item.slug,
            summary: editor.item.summary,
            description: editor.item.description,
            trainer: editor.item.trainer,
            duration: editor.item.duration,
            mode: editor.item.mode,
            location: editor.item.location,
            start_date: editor.item.startDate,
            end_date: editor.item.endDate,
            price: editor.item.price,
            member_price: editor.item.memberPrice,
            field: editor.item.field,
            capacity: editor.item.capacity,
            image: editor.item.image,
            sort_order: editor.item.sortOrder,
            registration_open: editor.item.registrationOpen !== false,
            is_published: editor.item.isPublished !== false,
          }
        : {
            registration_open: true,
            is_published: true,
            sort_order: 0,
          },
      submit: (values: Record<string, unknown>) =>
        adminApi.upsertCourse(editor.item ? { id: editor.item.id, ...values } : values),
    }
  }
  return {
    title: editor.item ? 'تعديل تصنيف خدمة' : 'إضافة تصنيف خدمة',
    fields: categoryFields,
    initial: editor.item ? { ...editor.item, sort_order: editor.item.sortOrder } : {},
    submit: (values: Record<string, unknown>) =>
      adminApi.upsertServiceCategory(editor.item ? { id: editor.item.id, ...values } : values),
  }
}
