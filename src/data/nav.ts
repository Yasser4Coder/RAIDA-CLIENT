export const navLinks = [
  { to: '/', label: 'الرئيسية' },
  { to: '/opportunities', label: 'الفرص' },
  { to: '/programs', label: 'البرامج' },
  { to: '/experts', label: 'الخبراء' },
  { to: '/services', label: 'الخدمات' },
  { to: '/events', label: 'الفعاليات' },
  { to: '/membership', label: 'العضوية' },
]

/** Secondary destinations, linked from the mobile menu, footer and community hub */
export const secondaryLinks = [
  { to: '/community', label: 'المجتمع' },
  { to: '/members', label: 'دليل الأعضاء' },
  { to: '/academies', label: 'الأكاديميات' },
  { to: '/brands', label: 'العلامات' },
  { to: '/consultations', label: 'الاستشارات' },
  { to: '/announcements', label: 'الإعلانات' },
  { to: '/project-check', label: 'اختبري مشروعكِ' },
  { to: '/member-of-month', label: 'رائدة الشهر' },
  { to: '/partnerships', label: 'الشراكات' },
  { to: '/sos-store', label: 'SOS Store' },
  { to: '/about', label: 'عن رائدة' },
]

export const footerGroups = [
  {
    title: 'الشبكة',
    links: [
      { to: '/community', label: 'المجتمع' },
      { to: '/members', label: 'دليل الأعضاء' },
      { to: '/experts', label: 'الخبراء' },
      { to: '/academies', label: 'الأكاديميات' },
      { to: '/brands', label: 'العلامات' },
    ],
  },
  {
    title: 'الفرص والتعلّم',
    links: [
      { to: '/opportunities', label: 'الفرص' },
      { to: '/programs', label: 'البرامج' },
      { to: '/events', label: 'الفعاليات' },
      { to: '/services', label: 'الخدمات' },
      { to: '/consultations', label: 'الاستشارات' },
      { to: '/project-check', label: 'اختبري مشروعكِ' },
    ],
  },
  {
    title: 'العضوية',
    links: [
      { to: '/membership', label: 'خطط العضوية' },
      { to: '/benefits', label: 'مقارنة المزايا' },
      { to: '/member-of-month', label: 'رائدة الشهر' },
      { to: '/dashboard', label: 'حسابي' },
    ],
  },
  {
    title: 'عن رائدة',
    links: [
      { to: '/about', label: 'قصّتنا' },
      { to: '/announcements', label: 'الإعلانات' },
      { to: '/partnerships', label: 'الشراكات' },
      { to: '/sos-store', label: 'SOS Store' },
    ],
  },
]

/** Entry points to the account form. The form reads these parameters. */
export const REGISTER_PATH = '/dashboard?mode=register'
export const planRegisterPath = (plan: string) => `/dashboard?mode=register&plan=${plan}`

export const contact = {
  email: 'raaida@sosgroupdz.com',
  phones: [
    { tel: '+213563578682', label: '0563 57 86 82' },
    { tel: '+213563580128', label: '0563 58 01 28' },
  ],
  place: 'الجزائر العاصمة، الجزائر',
}
