import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { meApi } from '../lib/catalog'
import { canAccessAdminPanel } from '../lib/plans'
import { planRegisterPath } from '../data/nav'

/** One rule everywhere: a plan is requested, then reviewed by RAIDA. */
export function useMembershipRequest() {
  const { user, refreshMe } = useAuth()
  const navigate = useNavigate()
  const [busyPlan, setBusyPlan] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const isCurrent = (plan: string) => user?.plan === plan && user.membershipStatus === 'approved'
  const isPending = (plan: string) => user?.plan === plan && user.membershipStatus === 'pending'
  const disabled = busyPlan !== null || user?.membershipStatus === 'pending'

  const label = (plan: string) => {
    if (isCurrent(plan)) return 'عضويتكِ الحالية'
    if (isPending(plan)) return 'بانتظار الموافقة'
    if (busyPlan === plan) return 'جارٍ الإرسال'
    return 'اطلبي العضوية'
  }

  const request = async (plan: string) => {
    if (!user) return navigate(planRegisterPath(plan))
    if (canAccessAdminPanel(user.role)) return navigate('/admin')
    if (isCurrent(plan)) return navigate('/dashboard')
    setBusyPlan(plan)
    setError(null)
    try {
      await meApi.requestMembership(plan)
      await refreshMe()
      navigate('/dashboard')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذّر إرسال طلب العضوية')
    } finally {
      setBusyPlan(null)
    }
  }

  return { user, request, label, disabled, error }
}
