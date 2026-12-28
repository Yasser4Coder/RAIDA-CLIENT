import {
  BarChart3, Bell, Briefcase, Building2, Calendar, CreditCard, GraduationCap, Handshake,
  LayoutDashboard, MessageSquare, Settings, Sparkles, Trophy, User, type LucideIcon,
} from 'lucide-react'

export type TabId =
  | 'overview' | 'opportunities' | 'consultations' | 'profile' | 'brand' | 'services' | 'programs'
  | 'events' | 'partnerships' | 'notifications' | 'analytics' | 'subscription' | 'settings' | 'membership'

export type NavItem<Id extends string = TabId> = { id: Id; label: string; short?: string; hint?: string; icon: LucideIcon }
export type NavGroup<Id extends string = TabId> = { label: string; items: NavItem<Id>[] }

export type AccountKind = 'guest' | 'business' | 'expert' | 'academy' | 'member'

export function accountKind(role: string, plan: string | null): AccountKind {
  if (role === 'guest') return 'guest'
  if (plan === 'BUSINESS') return 'business'
  if (plan === 'EXPERT') return 'expert'
  if (plan === 'ACADEMY') return 'academy'
  return 'member'
}

const CONSULTATIONS: Record<AccountKind, Pick<NavItem, 'label' | 'hint'>> = {
  guest: { label: 'الاستشارات', hint: 'اطلبي استشارة وتابعي الردود.' },
  member: { label: 'الاستشارات', hint: 'اطلبي استشارة وتابعي الردود.' },
  business: { label: 'طلب استشارة', hint: 'اطلبي من خبيرة أو أكاديمية أو من إدارة رائدة.' },
  expert: { label: 'طلبات الاستشارة', hint: 'ما يصلكِ من العملاء عبر ملفكِ العام.' },
  academy: { label: 'طلبات الاستشارة', hint: 'ما يصلكِ من العملاء عبر ملف الأكاديمية.' },
}

const PROFILE: Record<AccountKind, Pick<NavItem, 'label' | 'hint'>> = {
  guest: { label: 'الملف الشخصي', hint: 'اسمكِ ومدينتكِ وصورتكِ.' },
  member: { label: 'الملف الشخصي', hint: 'ما يراه الزوار في دليل العضوات.' },
  business: { label: 'الملف الشخصي', hint: 'ملفكِ في دليل العضوات. صفحة العلامة لها قسم مستقل.' },
  expert: { label: 'ملف الخبيرة', hint: 'من هذا الملف يطلب العملاء استشارتكِ.' },
  academy: { label: 'ملف الأكاديمية', hint: 'ما يراه الزوار في دليل الأكاديميات.' },
}

const SERVICES: Record<AccountKind, string> = {
  guest: '', member: 'الخدمات والمنتجات', business: 'الخدمات والمنتجات', expert: 'خدماتي', academy: 'خدمات المركز',
}

export function buildNav(kind: AccountKind): NavGroup[] {
  const guest = kind === 'guest'
  const profile: NavItem = { id: 'profile', short: 'ملفي', icon: User, ...PROFILE[kind] }
  const notifications: NavItem = { id: 'notifications', label: 'الإشعارات', icon: Bell }
  return [
    {
      label: 'عملكِ اليوم',
      items: [
        { id: 'overview', label: 'نظرة عامة', short: 'الرئيسية', icon: LayoutDashboard },
        { id: 'consultations', short: 'الاستشارات', icon: MessageSquare, ...CONSULTATIONS[kind] },
        { id: 'opportunities', label: 'الفرص', icon: Trophy, hint: 'منح ومسابقات ومبادرات منشورة في رائدة.' },
        notifications,
      ],
    },
    {
      label: 'حضوركِ في رائدة',
      items: guest
        ? [profile, { id: 'membership', label: 'الترقية للعضوية', icon: Sparkles, hint: 'يراجع فريق رائدة كل طلب قبل قبوله.' }]
        : [
            profile,
            ...(kind === 'business'
              ? [{ id: 'brand', label: 'علامتي التجارية', icon: Building2, hint: 'صفحة علامة واحدة ضمن عضوية الأعمال.' } as NavItem]
              : []),
            { id: 'services', label: SERVICES[kind], icon: Briefcase, hint: 'تظهر في ملفكِ العام.' },
            ...(kind === 'academy'
              ? [{ id: 'programs', label: 'البرامج والدورات', icon: GraduationCap, hint: 'تظهر في ملف الأكاديمية ودليل الأكاديميات.' } as NavItem]
              : []),
            { id: 'events', label: 'فعالياتي', icon: Calendar, hint: 'الفعاليات التي سجّلتِ فيها.' },
            { id: 'partnerships', label: 'الشراكات', icon: Handshake },
          ],
    },
    ...(guest
      ? []
      : [{
          label: 'الحساب',
          items: [
            { id: 'analytics', label: 'التحليلات', icon: BarChart3, hint: 'أرقام حسابكِ كما هي الآن.' },
            { id: 'subscription', label: 'الاشتراك', icon: CreditCard },
            { id: 'settings', label: 'الإعدادات', icon: Settings },
          ] as NavItem[],
        }]),
  ]
}

export const MOBILE_TABS: TabId[] = ['overview', 'consultations', 'opportunities', 'profile']
