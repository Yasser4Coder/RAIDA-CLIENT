import type { PricingPlan } from '../types/api'
import { asArray } from './normalize'
import { plainText } from './format'

/** Included in all three paid plans; listed once instead of three times. */
export const SHARED_BENEFITS = [
  '4 دورات تدريبية عن بُعد مجانية كل سنة',
  'استشارتان مجانيتان كل سنة',
  '30% تخفيض على خدمات SOS Group',
  'أولوية المشاركة في المعارض والملتقيات',
  'فرص الترويج داخل مجتمع رائدة',
]

const SHARED = /^4 دورات|^استشارتان|^30%|أولوية المشاركة في (المعارض|الملتقيات)|^فرص الترويج/

export const planFeatures = (plan: PricingPlan) => asArray<string>(plan.features).map(plainText)
export const planDifferences = (plan: PricingPlan) => planFeatures(plan).filter((f) => !SHARED.test(f))

export const AUDIENCE: Record<string, string> = {
  BUSINESS: 'لصاحبات المشاريع والعلامات',
  EXPERT: 'للمدربات والخبيرات والمستشارات',
  ACADEMY: 'للأكاديميات ومراكز التدريب',
}
export const SHORT_NAME: Record<string, string> = {
  BUSINESS: 'عضوية الأعمال',
  EXPERT: 'عضوية الخبيرات',
  ACADEMY: 'عضوية الأكاديميات',
}
export const sortPlans = (plans?: PricingPlan[] | null) =>
  [...(plans ?? [])].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
