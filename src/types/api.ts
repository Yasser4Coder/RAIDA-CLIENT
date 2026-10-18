export type SocialLinks = Record<string, string>

export type Member = {
  id: string
  userId?: string
  name: string
  title: string
  specialty: string
  city: string
  wilaya: string
  phone?: string
  category: string
  services: string[]
  image: string | null
  cover: string | null
  bio: string | null
  website: string | null
  social: SocialLinks
  achievements: string[]
  products: string[]
  programs: string[]
  projects: string[]
  plan?: string
  isPublic?: boolean
  profileViews?: number
  brand?: Brand | null
}

export type Brand = {
  id: string
  name: string
  category: string
  description: string
  logo: string | null
  cover: string | null
  story: string | null
  founderId?: string
  founder?: Member
  products: string[]
  services: string[]
  news: string[]
  isActive?: boolean
}

export type EventSpeaker = {
  name: string
  title?: string
  image?: string
}

export type EventItem = {
  id: string
  title: string
  date: string
  time: string
  location: string
  image: string | null
  speakers: EventSpeaker[]
  description: string
  agenda: { time: string; title: string }[]
  sponsors: string[]
  category: string
  price: string
  capacity?: number | null
  registrationUrl?: string | null
  isPublished?: boolean
  startsAt?: string | null
}

export type Partner = {
  id: string
  name: string
  type: string
  logo?: string | null
  website?: string | null
  isActive?: boolean
}

export type PartnershipTier = {
  id: string
  name: string
  nameAr: string
  description: string
  benefits: string[]
  color: string
  sortOrder?: number
}

export type PricingPlan = {
  id: string
  name: string
  nameAr: string
  price: string
  originalPrice?: string | null
  launchPrice?: string | null
  launchSavings?: string | null
  period: string
  description: string
  features: string[]
  cta: string
  highlighted: boolean
  sortOrder?: number
  isActive?: boolean
  grantsAccess?: boolean
}

export type SuccessStory = {
  id: string
  title: string
  excerpt: string
  image: string | null
  author: string
  category: string
  featured: boolean
  isPublished?: boolean
}

export type ServiceCategory = {
  id: string
  name: string
  icon: string
  count: number
  sortOrder?: number
}

export type CommunityCard = {
  id: string
  title: string
  description: string
  icon: string
  color: string
  sortOrder?: number
}

export type PlatformStat = {
  id: string
  key?: string
  label: string
  value: number
  suffix: string
  sortOrder?: number
}

export type Consultation = {
  id: string
  guestName: string
  guestEmail: string
  guestPhone: string | null
  subject: string
  message: string
  field?: string | null
  consultationType?: string | null
  mode?: 'online' | 'in_person' | null
  preferredAt?: string | null
  wilaya?: string | null
  status: 'new' | 'read' | 'done' | 'archived'
  targetType?: 'member' | 'raida'
  adminReply?: string | null
  repliedAt?: string | null
  direction?: 'received' | 'sent' | null
  consultantName?: string | null
  memberName?: string | null
  memberProfileId?: string | null
  createdAt: string
}

export type CmsProgram = {
  id: string
  kind: 'annual' | 'specialized'
  number?: string | null
  title: string
  description?: string | null
  trainer?: string | null
  duration?: string | null
  mode?: string | null
  level?: string | null
  memberPrice?: string | null
  publicPrice?: string | null
  field?: string | null
  month?: string | null
  sortOrder?: number
  isPublished?: boolean
}

export type CmsOpportunity = {
  id: string
  type: string
  title: string
  description: string
  deadline?: string | null
  applyUrl?: string | null
  sortOrder?: number
  isPublished?: boolean
}

export type Announcement = {
  id: string
  title: string
  excerpt: string | null
  body: string
  image: string | null
  category: string
  source: string | null
  featured: boolean
  publishedAt?: string | null
  sortOrder?: number
  isPublished?: boolean
}

export type CourseAnnouncement = {
  id: string
  slug: string
  title: string
  summary?: string | null
  description?: string | null
  trainer?: string | null
  duration?: string | null
  mode?: string | null
  location?: string | null
  startDate?: string | null
  endDate?: string | null
  price?: string | null
  memberPrice?: string | null
  image?: string | null
  capacity?: number | null
  field?: string | null
  registrationOpen?: boolean
  sortOrder?: number
  registrationCount?: number | null
  isPublished?: boolean
  createdAt?: string
}

export type CourseRegistration = {
  id: string
  courseId: string
  courseTitle?: string | null
  courseSlug?: string | null
  name: string
  email: string
  phone?: string | null
  notes?: string | null
  status: 'new' | 'confirmed' | 'waitlist' | 'canceled'
  adminNotes?: string | null
  userId?: string | null
  createdAt: string
}

export type PartnershipInquiry = {
  id: string
  name: string
  email: string
  organization: string
  tier: string | null
  message: string
  status: 'new' | 'read' | 'done' | 'archived'
  createdAt: string
}

export type NotificationItem = {
  id: string
  text: string
  time?: string
  unread: boolean
  type?: string
  createdAt?: string
}

export type UserSafe = {
  id: string
  email: string
  role: string
  plan: string | null
  membershipStatus?: string
  isActive: boolean
  isEmailVerified: boolean
  hasAccess?: boolean
}

export type AdminUser = UserSafe & { profile: Member | null }

export type AdminRevenue = {
  monthlyRevenue: number
  averageSubscription: number
  payingMembers: number
  totalMembers: number
  breakdown: {
    plan: string
    nameAr: string
    price: string
    members: number
    monthlyRevenue: number
  }[]
}

export type ApiListMeta = {
  page: number
  limit: number
  total: number
  totalPages: number
}

export type ApiSuccess<T> = {
  success: true
  data: T
  meta?: ApiListMeta
}

export type ApiError = {
  success: false
  message: string
  code?: string
  errors?: { path: string; message: string }[]
}
