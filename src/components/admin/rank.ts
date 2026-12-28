/** Mirrors the server: staff can only change accounts below their own role. */
const RANK: Record<string, number> = { guest: 1, client: 1, member: 1, moderator: 2, worker: 2, admin: 3, super_admin: 4 }

export const canManage = (mine: string, theirs: string) => (RANK[theirs] ?? 99) < (RANK[mine] ?? 0)
