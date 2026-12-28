import { createContext, useContext } from 'react'
import type { adminApi } from '../../lib/catalog'
import type { AdminUser, UserSafe } from '../../types/api'
import type { Editor } from './editors'
import type { AdminTab } from './nav'

export type Overview = Awaited<ReturnType<typeof adminApi.overview>>

type Admin = {
  me: UserSafe
  finance: boolean
  overview: Overview | null
  /** New partnership requests and new course registrations: the overview API does not count them. */
  newInquiries: number
  newRegistrations: number
  view: string | null
  go: (tab: AdminTab, view?: string) => void
  edit: (editor: Editor, reload: () => void) => void
  openUser: (user: AdminUser, reload: () => void) => void
  /** Runs an action, says how it went, and refreshes the counts. Resolves to false when it failed. */
  run: (action: () => Promise<unknown>, done: string) => Promise<boolean>
  remove: (label: string, action: () => Promise<unknown>, reload: () => void) => Promise<void>
}

export const AdminContext = createContext<Admin | null>(null)

export function useAdmin(): Admin {
  const value = useContext(AdminContext)
  if (!value) throw new Error('useAdmin outside AdminContext')
  return value
}
