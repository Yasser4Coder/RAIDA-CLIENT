import {
  Building2, Calendar, CreditCard, FileText, GraduationCap, Handshake, LayoutDashboard, MessageSquare, Users, Wallet,
} from 'lucide-react'
import type { NavGroup } from '../dashboard/nav'

export type AdminTab =
  | 'overview' | 'users' | 'brands' | 'events' | 'partnerships' | 'consultations' | 'courses' | 'plans' | 'content' | 'revenue'

export const adminNav = (finance: boolean): NavGroup<AdminTab>[] => [
  {
    label: 'العمل اليومي',
    items: [
      { id: 'overview', label: 'نظرة عامة', short: 'الرئيسية', icon: LayoutDashboard, hint: 'ما ينتظر المراجعة، وأرقام المنصة الآن.' },
      { id: 'users', label: 'الحسابات', icon: Users, hint: 'العضوات والزائرات وفريق العمل.' },
      { id: 'consultations', label: 'الاستشارات', icon: MessageSquare, hint: 'كل الطلبات، مع الرد والمتابعة.' },
      { id: 'courses', label: 'الدورات', icon: GraduationCap, hint: 'إعلانات الدورات وتسجيلاتها.' },
      { id: 'partnerships', label: 'الشراكات', icon: Handshake, hint: 'الطلبات والشركاء ومستويات الشراكة.' },
    ],
  },
  {
    label: 'ما يظهر في الموقع',
    items: [
      { id: 'brands', label: 'العلامات', icon: Building2, hint: 'العلامات المعروضة في الدليل.' },
      { id: 'events', label: 'الفعاليات', icon: Calendar, hint: 'إنشاء الفعاليات ونشرها.' },
      { id: 'content', label: 'المحتوى', icon: FileText, hint: 'الإعلانات والفرص والبرامج وأقسام الصفحة الرئيسية.' },
    ],
  },
  {
    label: 'العضويات',
    items: [
      { id: 'plans', label: 'خطط العضوية', icon: CreditCard, hint: 'الأسعار والمزايا وصلاحية الدخول.' },
      ...(finance
        ? [{ id: 'revenue' as const, label: 'المالية', icon: Wallet, hint: 'تقدير للإدارة فقط، لا يظهر للموظفات.' }]
        : []),
    ],
  },
]

export const ADMIN_TABS: AdminTab[] = ['overview', 'users', 'consultations', 'courses']
