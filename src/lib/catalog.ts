import { apiList, apiRequest, apiUpload, setAccessToken, getAccessToken } from './api'
import type {
  AdminRevenue,
  AdminUser,
  Brand,
  CommunityCard,
  Consultation,
  EventItem,
  Member,
  NotificationItem,
  Partner,
  PartnershipInquiry,
  PartnershipTier,
  PlatformStat,
  PricingPlan,
  ServiceCategory,
  SuccessStory,
  UserSafe,
} from '../types/api'

export const catalogApi = {
  members: (query?: Record<string, string | number | undefined>) =>
    apiList<Member>('/members', query),
  member: (id: string) => apiRequest<Member>(`/members/${id}`, { auth: false }),
  brands: (query?: Record<string, string | number | undefined>) =>
    apiList<Brand>('/brands', query),
  brand: (id: string) => apiRequest<Brand>(`/brands/${id}`, { auth: false }),
  events: (query?: Record<string, string | number | undefined>) =>
    apiList<EventItem>('/events', query),
  event: (id: string) => apiRequest<EventItem>(`/events/${id}`, { auth: false }),
  partners: () => apiRequest<Partner[]>('/partners', { auth: false }),
  partnershipTiers: () => apiRequest<PartnershipTier[]>('/partnership-tiers', { auth: false }),
  plans: () => apiRequest<PricingPlan[]>('/plans', { auth: false }),
  successStories: () => apiRequest<SuccessStory[]>('/success-stories', { auth: false }),
  serviceCategories: () => apiRequest<ServiceCategory[]>('/service-categories', { auth: false }),
  communityCards: () => apiRequest<CommunityCard[]>('/community-cards', { auth: false }),
  stats: () => apiRequest<PlatformStat[]>('/stats', { auth: false }),
  recordVisit: (visitorKey: string) =>
    apiRequest<{ recorded: boolean; isNew: boolean }>('/analytics/visit', {
      method: 'POST',
      body: { visitorKey },
      auth: false,
    }),
  wilayas: () => apiRequest<string[]>('/wilayas', { auth: false }),
  programs: () => apiRequest<import('../types/api').CmsProgram[]>('/programs', { auth: false }),
  opportunities: () =>
    apiRequest<import('../types/api').CmsOpportunity[]>('/opportunities', { auth: false }),
  announcements: () =>
    apiRequest<import('../types/api').Announcement[]>('/announcements', { auth: false }),
  courses: () =>
    apiRequest<import('../types/api').CourseAnnouncement[]>('/courses', { auth: false }),
  course: (slug: string) =>
    apiRequest<import('../types/api').CourseAnnouncement>(`/courses/${slug}`, { auth: false }),
  registerCourse: (
    slug: string,
    payload: { name: string; email: string; phone?: string; notes?: string },
  ) =>
    apiRequest<{ received: boolean; id: string; status: string }>(`/courses/${slug}/register`, {
      method: 'POST',
      body: payload,
    }),
}

export const authApi = {
  async login(email: string, password: string) {
    const data = await apiRequest<{
      user: UserSafe
      profile: Member | null
      accessToken: string
    }>('/auth/login', { method: 'POST', body: { email, password }, auth: false })
    setAccessToken(data.accessToken)
    return data
  },
  async register(payload: {
    email: string
    password: string
    name: string
    phone: string
    accountType: 'guest' | 'member'
    plan?: string
    title?: string
    specialty?: string
    city?: string
    wilaya?: string
    category?: string
    website?: string
    bio?: string | null
    programs?: string[]
  }) {
    const data = await apiRequest<{
      user: UserSafe
      profile: Member | null
      accessToken: string | null
      requiresEmailVerification?: boolean
    }>('/auth/register', { method: 'POST', body: payload, auth: false })
    if (data.accessToken) setAccessToken(data.accessToken)
    else setAccessToken(null)
    return data
  },
  async me() {
    return apiRequest<{ user: UserSafe; profile: Member | null }>('/auth/me')
  },
  async refresh() {
    const data = await apiRequest<{ user: UserSafe; accessToken: string }>('/auth/refresh', {
      method: 'POST',
      body: {},
      auth: false,
    })
    setAccessToken(data.accessToken)
    return data
  },
  async logout() {
    try {
      await apiRequest<void>('/auth/logout', { method: 'POST', body: {} })
    } finally {
      setAccessToken(null)
    }
  },
  verifyEmail: (token: string) =>
    apiRequest<{ verified: boolean }>('/auth/verify-email', {
      method: 'POST',
      body: { token },
      auth: false,
    }),
  resendVerification: (email: string) =>
    apiRequest<{ sent: boolean }>('/auth/resend-verification', {
      method: 'POST',
      body: { email },
      auth: false,
    }),
  forgotPassword: (email: string) =>
    apiRequest<{ sent: boolean }>('/auth/forgot-password', {
      method: 'POST',
      body: { email },
      auth: false,
    }),
  resetPassword: (token: string, password: string) =>
    apiRequest<{ reset: boolean }>('/auth/reset-password', {
      method: 'POST',
      body: { token, password },
      auth: false,
    }),
  isAuthenticated() {
    return Boolean(getAccessToken())
  },
}

export const meApi = {
  dashboard: () =>
    apiRequest<{
      user: UserSafe | null
      profile: Member | null
      brand: Brand | null
      stats: {
        profileViews: number
        upcomingEvents: number
        unreadNotifications: number
        unreadConsultations: number
      }
      upcomingEvents: EventItem[]
    }>('/me/dashboard'),
  notifications: () => apiList<NotificationItem>('/me/notifications'),
  markNotificationRead: (id: string) =>
    apiRequest<NotificationItem>(`/me/notifications/${id}/read`, { method: 'PATCH', body: {} }),
  updateProfile: (payload: Partial<Member>) =>
    apiRequest<Member>('/me/profile', { method: 'PATCH', body: payload }),
  createBrand: (payload: Record<string, unknown>) =>
    apiRequest<Brand>('/brands', { method: 'POST', body: payload }),
  updateBrand: (id: string, payload: Record<string, unknown>) =>
    apiRequest<Brand>(`/brands/${id}`, { method: 'PATCH', body: payload }),
  consultations: (query?: Record<string, string | number | undefined>) =>
    apiList<Consultation>('/me/consultations', query),
  markConsultationRead: (id: string) =>
    apiRequest<Consultation>(`/me/consultations/${id}/read`, { method: 'PATCH', body: {} }),
  updateConsultationStatus: (id: string, status: Consultation['status']) =>
    apiRequest<Consultation>(`/me/consultations/${id}/status`, {
      method: 'PATCH',
      body: { status },
    }),
  updatePlan: (plan: string) =>
    apiRequest<UserSafe>('/me/plan', { method: 'PATCH', body: { plan } }),
  requestMembership: (plan: string) =>
    apiRequest<UserSafe>('/me/membership', { method: 'POST', body: { plan } }),
  registerEvent: (eventId: string) =>
    apiRequest<{ registrationId: string; status: string }>(`/events/${eventId}/register`, {
      method: 'POST',
      body: {},
    }),
}

export const uploadApi = {
  image: (file: File) => apiUpload<{ url: string }>('/uploads', file),
}

export const publicApi = {
  sendConsultation: (
    memberId: string,
    payload: {
      name: string
      email: string
      phone?: string
      field: string
      consultationType: string
      mode: 'online' | 'in_person'
      preferredAt: string
      wilaya?: string
      subject?: string
      message: string
    },
  ) =>
    apiRequest<{ received: boolean; id: string }>(`/members/${memberId}/consultations`, {
      method: 'POST',
      body: payload,
    }),
  sendRaidaConsultation: (payload: {
    name: string
    email: string
    phone?: string
    field: string
    consultationType: string
    mode: 'online' | 'in_person'
    preferredAt: string
    wilaya?: string
    subject?: string
    message: string
  }) =>
    apiRequest<{ received: boolean; id: string }>('/consultations/raida', {
      method: 'POST',
      body: payload,
    }),
  sendPartnershipInquiry: (payload: {
    name: string
    email: string
    organization: string
    tier?: string
    message: string
  }) =>
    apiRequest<{ received: boolean; id: string }>('/partnership-inquiries', {
      method: 'POST',
      body: payload,
      auth: false,
    }),
}

export const adminApi = {
  overview: () =>
    apiRequest<{
      kpis: {
        members: number
        guests?: number
        pendingMemberships?: number
        brands: number
        activeEvents: number
        totalEvents?: number
        partners: number
        consultationsNew?: number
        consultationsTotal?: number
        announcements?: number
        opportunities?: number
        programs?: number
        workers?: number
        totalUsers?: number
      }
      planDistribution: { plan: string; count: number | string }[]
      recentMembers: (Member & {
        plan?: string
        email?: string
        isActive?: boolean
        membershipStatus?: string
        role?: string
      })[]
      recentConsultations?: {
        id: string
        guestName?: string
        subject?: string
        status?: string
      }[]
    }>('/admin/overview'),
  testTelegram: () =>
    apiRequest<{ ok: boolean; message: string; chats?: { chatId: string; ok: boolean }[] }>(
      '/admin/telegram/test',
      { method: 'POST', body: {} },
    ),
  revenue: () => apiRequest<AdminRevenue>('/admin/revenue'),

  users: (query?: Record<string, string | number | undefined>) =>
    apiList<AdminUser>('/admin/users', query),
  createUser: (payload: Record<string, unknown>) =>
    apiRequest<AdminUser>('/admin/users', { method: 'POST', body: payload }),
  updateUser: (id: string, payload: Record<string, unknown>) =>
    apiRequest<AdminUser>(`/admin/users/${id}`, { method: 'PATCH', body: payload }),
  deleteUser: (id: string) => apiRequest<void>(`/admin/users/${id}`, { method: 'DELETE' }),

  brands: (query?: Record<string, string | number | undefined>) => apiList<Brand>('/admin/brands', query),
  createBrand: (payload: Record<string, unknown>) =>
    apiRequest<Brand>('/admin/brands', { method: 'POST', body: payload }),
  updateBrand: (id: string, payload: Record<string, unknown>) =>
    apiRequest<Brand>(`/admin/brands/${id}`, { method: 'PATCH', body: payload }),
  deleteBrand: (id: string) => apiRequest<void>(`/admin/brands/${id}`, { method: 'DELETE' }),

  events: (query?: Record<string, string | number | undefined>) =>
    apiList<EventItem>('/admin/events', query),
  createEvent: (payload: Record<string, unknown>) =>
    apiRequest<EventItem>('/admin/events', { method: 'POST', body: payload }),
  updateEvent: (id: string, payload: Record<string, unknown>) =>
    apiRequest<EventItem>(`/admin/events/${id}`, { method: 'PATCH', body: payload }),
  deleteEvent: (id: string) => apiRequest<void>(`/admin/events/${id}`, { method: 'DELETE' }),

  partners: () => apiRequest<Partner[]>('/admin/partners'),
  upsertPartner: (payload: Record<string, unknown>) =>
    apiRequest<Partner>('/admin/partners', { method: 'POST', body: payload }),
  deletePartner: (id: string) => apiRequest<void>(`/admin/partners/${id}`, { method: 'DELETE' }),
  partnershipInquiries: () => apiRequest<PartnershipInquiry[]>('/admin/partnership-inquiries'),
  markPartnershipInquiryRead: (id: string) =>
    apiRequest<PartnershipInquiry>(`/admin/partnership-inquiries/${id}/read`, {
      method: 'PATCH',
      body: {},
    }),

  tiers: () => apiRequest<PartnershipTier[]>('/admin/partnership-tiers'),
  upsertTier: (payload: Record<string, unknown>) =>
    apiRequest<PartnershipTier>('/admin/partnership-tiers', { method: 'POST', body: payload }),
  deleteTier: (id: string) =>
    apiRequest<void>(`/admin/partnership-tiers/${id}`, { method: 'DELETE' }),

  plans: () => apiRequest<PricingPlan[]>('/admin/plans'),
  createPlan: (payload: Record<string, unknown>) =>
    apiRequest<PricingPlan>('/admin/plans', { method: 'POST', body: payload }),
  updatePlan: (id: string, payload: Record<string, unknown>) =>
    apiRequest<PricingPlan>(`/admin/plans/${id}`, { method: 'PATCH', body: payload }),
  deletePlan: (id: string) => apiRequest<void>(`/admin/plans/${id}`, { method: 'DELETE' }),

  stories: () => apiRequest<SuccessStory[]>('/admin/success-stories'),
  upsertStory: (payload: Record<string, unknown>) =>
    apiRequest<SuccessStory>('/admin/success-stories', { method: 'POST', body: payload }),
  deleteStory: (id: string) =>
    apiRequest<void>(`/admin/success-stories/${id}`, { method: 'DELETE' }),

  communityCards: () => apiRequest<CommunityCard[]>('/admin/community-cards'),
  upsertCommunityCard: (payload: Record<string, unknown>) =>
    apiRequest<CommunityCard>('/admin/community-cards', { method: 'POST', body: payload }),
  deleteCommunityCard: (id: string) =>
    apiRequest<void>(`/admin/community-cards/${id}`, { method: 'DELETE' }),

  stats: () => apiRequest<PlatformStat[]>('/admin/stats'),
  upsertStat: (payload: Record<string, unknown>) =>
    apiRequest<PlatformStat>('/admin/stats', { method: 'POST', body: payload }),
  deleteStat: (id: string) => apiRequest<void>(`/admin/stats/${id}`, { method: 'DELETE' }),

  serviceCategories: () => apiRequest<ServiceCategory[]>('/admin/service-categories'),
  upsertServiceCategory: (payload: Record<string, unknown>) =>
    apiRequest<ServiceCategory>('/admin/service-categories', { method: 'POST', body: payload }),
  deleteServiceCategory: (id: string) =>
    apiRequest<void>(`/admin/service-categories/${id}`, { method: 'DELETE' }),

  consultations: (query?: Record<string, string | number | undefined>) =>
    apiList<Consultation>('/admin/consultations', query),
  replyConsultation: (id: string, reply: string) =>
    apiRequest<Consultation>(`/admin/consultations/${id}/reply`, {
      method: 'PATCH',
      body: { reply },
    }),
  updateConsultationStatus: (id: string, status: string) =>
    apiRequest<Consultation>(`/admin/consultations/${id}/status`, {
      method: 'PATCH',
      body: { status },
    }),
  deleteConsultation: (id: string) =>
    apiRequest<void>(`/admin/consultations/${id}`, { method: 'DELETE' }),

  programs: () => apiRequest<import('../types/api').CmsProgram[]>('/admin/programs'),
  upsertProgram: (payload: Record<string, unknown>) =>
    apiRequest<import('../types/api').CmsProgram>('/admin/programs', {
      method: 'POST',
      body: payload,
    }),
  deleteProgram: (id: string) => apiRequest<void>(`/admin/programs/${id}`, { method: 'DELETE' }),

  opportunities: () => apiRequest<import('../types/api').CmsOpportunity[]>('/admin/opportunities'),
  upsertOpportunity: (payload: Record<string, unknown>) =>
    apiRequest<import('../types/api').CmsOpportunity>('/admin/opportunities', {
      method: 'POST',
      body: payload,
    }),
  deleteOpportunity: (id: string) =>
    apiRequest<void>(`/admin/opportunities/${id}`, { method: 'DELETE' }),

  announcements: () => apiRequest<import('../types/api').Announcement[]>('/admin/announcements'),
  upsertAnnouncement: (payload: Record<string, unknown>) =>
    apiRequest<import('../types/api').Announcement>('/admin/announcements', {
      method: 'POST',
      body: payload,
    }),
  deleteAnnouncement: (id: string) =>
    apiRequest<void>(`/admin/announcements/${id}`, { method: 'DELETE' }),

  courses: () =>
    apiRequest<import('../types/api').CourseAnnouncement[]>('/admin/courses'),
  upsertCourse: (payload: Record<string, unknown>) =>
    apiRequest<import('../types/api').CourseAnnouncement>('/admin/courses', {
      method: 'POST',
      body: payload,
    }),
  deleteCourse: (id: string) => apiRequest<void>(`/admin/courses/${id}`, { method: 'DELETE' }),
  courseRegistrations: (query?: Record<string, string | number | undefined>) =>
    apiList<import('../types/api').CourseRegistration>('/admin/course-registrations', query),
  updateCourseRegistrationStatus: (
    id: string,
    status: string,
    adminNotes?: string | null,
  ) =>
    apiRequest<import('../types/api').CourseRegistration>(
      `/admin/course-registrations/${id}/status`,
      {
        method: 'PATCH',
        body: { status, adminNotes },
      },
    ),
  deleteCourseRegistration: (id: string) =>
    apiRequest<void>(`/admin/course-registrations/${id}`, { method: 'DELETE' }),
}
