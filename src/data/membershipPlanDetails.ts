export type PlanKey = 'BUSINESS' | 'EXPERT' | 'ACADEMY'

export const PLAN_SLUGS: Record<PlanKey, string> = {
  BUSINESS: 'business',
  EXPERT: 'experts',
  ACADEMY: 'academies',
}

export const SLUG_TO_PLAN: Record<string, PlanKey> = {
  business: 'BUSINESS',
  experts: 'EXPERT',
  academies: 'ACADEMY',
  BUSINESS: 'BUSINESS',
  EXPERT: 'EXPERT',
  ACADEMY: 'ACADEMY',
}

export function planDetailPath(planName: string): string {
  const key = planName.toUpperCase() as PlanKey
  const slug = PLAN_SLUGS[key]
  return slug ? `/membership/${slug}` : '/membership'
}
