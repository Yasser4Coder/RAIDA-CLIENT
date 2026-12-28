import type { Announcement, CourseAnnouncement, EventItem, Member, PlatformStat } from '../types/api'
import { catalogApi } from './catalog'

/* ——— Counting, prices, text ——— */

type Forms = { one: string; two: string; few: string; many: string }

export const nouns = {
  member: { one: 'عضوة واحدة', two: 'عضوتان', few: 'عضوات', many: 'عضوة' },
  profile: { one: 'ملف واحد', two: 'ملفان', few: 'ملفات', many: 'ملفًا' },
  brand: { one: 'علامة واحدة', two: 'علامتان', few: 'علامات', many: 'علامة' },
  academy: { one: 'مؤسسة واحدة', two: 'مؤسستان', few: 'مؤسسات', many: 'مؤسسة' },
  seat: { one: 'مقعد واحد', two: 'مقعدان', few: 'مقاعد', many: 'مقعدًا' },
} satisfies Record<string, Forms>

/** Arabic number agreement: 1، 2، 3–10، 11+. */
export function countLabel(n: number, f: Forms): string {
  if (n === 1) return f.one
  if (n === 2) return f.two
  const tail = n % 100
  if (tail >= 3 && tail <= 10) return `${n} ${f.few}`
  return `${n} ${tail >= 11 ? f.many : f.one.split(' ')[0]}`
}

export const formatNumber = (n: number) => n.toLocaleString('en-US')

const DIGITS = '٠١٢٣٤٥٦٧٨٩'
export const westernDigits = (s: string) => s.replace(/[٠-٩]/g, (d) => String(DIGITS.indexOf(d)))

/** "9500" → "9,500 دج". Free text such as «مجاني للأعضاء» is returned unchanged. */
export function formatPrice(value?: string | null): string {
  const raw = westernDigits((value || '').trim())
  if (!raw) return ''
  const withSeparators = raw.replace(/\d{4,}/g, (d) => Number(d).toLocaleString('en-US'))
  if (/^[\d,.\s]+$/.test(raw)) return `${withSeparators} دج`
  return withSeparators
}

/** A list of price levels: "7500 دج - 9500 دج" → ["7,500 دج", "9,500 دج"]. */
export function priceLevels(value?: string | null): string[] {
  const text = formatPrice(value)
  const parts = text.split(/\s*[-–/]\s*/).filter(Boolean)
  return parts.length > 1 && parts.every((p) => /\d/.test(p)) ? parts : text ? [text] : []
}

/** Official notices are shown without emoji bullets; the words are untouched. */
export function plainText(value?: string | null): string {
  return (value || '')
    .replace(/\p{Extended_Pictographic}|\p{Emoji_Modifier}|\uFE0F|\u200D|\u20E3/gu, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/^[ \t]+|[ \t]+$/gm, '')
    .replace(/\bOnline\b/gi, 'عن بُعد')
    .trim()
}

export const modeLabel = (mode?: string | null) =>
  (mode || '').replace(/\bOnline\b/gi, 'عن بُعد').replace(/أونلاين/g, 'عن بُعد')

/* ——— People and places ——— */

const LATIN_WILAYAS: Record<string, string> = {
  alger: 'الجزائر',
  algiers: 'الجزائر',
  boumerdes: 'بومرداس',
  'boumerdès': 'بومرداس',
  oran: 'وهران',
  constantine: 'قسنطينة',
  annaba: 'عنابة',
  setif: 'سطيف',
  'sétif': 'سطيف',
  bejaia: 'بجاية',
  'béjaïa': 'بجاية',
  tlemcen: 'تلمسان',
  batna: 'باتنة',
  blida: 'البليدة',
  'tizi ouzou': 'تيزي وزو',
}

export const wilayaLabel = (value?: string | null) => {
  const v = (value || '').trim()
  return LATIN_WILAYAS[v.toLowerCase()] ?? v
}

export const placeOf = (m: Pick<Member, 'city' | 'wilaya'>) =>
  (m.city || '').replace(/\s+،\s*/g, '، ').trim() || wilayaLabel(m.wilaya)

/** Old seed records point to wireframe art: treat it as "no photo". */
export const realImage = (src?: string | null) => (src && !/wireframe/i.test(src) ? src : null)

/** Seed text written for the team, not for visitors. */
export const realBio = (bio?: string | null) => {
  const text = (bio || '').trim()
  return /قيد الإكمال|ستُضاف قريب/.test(text) ? '' : text
}

export function craftOf(m: Member): string {
  const title = (m.title || '').trim()
  return title || m.specialty || m.category || ''
}

export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter((w) => !/^(مؤسسة|مدرسة|أكاديمية|مركز|the)$/i.test(w))
  const picked = (words.length ? words : name.trim().split(/\s+/)).slice(0, 2)
  // A zero-width non-joiner keeps two Arabic initials from joining into one shape.
  return picked.map((w) => w[0]?.toUpperCase()).join('\u200c')
}

export const firstSentence = (text: string, max = 150) => {
  const clean = plainText(text).replace(/\s*\n\s*/g, ' ')
  const cut = clean.match(/^.{30,}?(?<!\.)[.؟!](?!\.)/u)?.[0]
  if (cut && cut.length <= max) return cut
  if (clean.length <= max) return clean
  return `${clean.slice(0, clean.lastIndexOf(' ', max))}…`
}

/** Profiles with more to read come first. */
export const completeness = (m: Member) =>
  (realImage(m.image) ? 2 : 0) + (realBio(m.bio) ? 2 : 0) + (m.specialty ? 1 : 0)

/** The directories must stay complete past the API page size. */
export async function loadMembers(plan?: string): Promise<Member[]> {
  const first = await catalogApi.members({ limit: 100, plan })
  const pages = first.meta?.totalPages ?? 1
  if (pages <= 1) return first.data
  const rest = await Promise.all(
    Array.from({ length: Math.min(pages, 20) - 1 }, (_, i) =>
      catalogApi.members({ limit: 100, plan, page: i + 2 }),
    ),
  )
  return [...first.data, ...rest.flatMap((r) => r.data)]
}

/* ——— Dates ——— */

export const MONTHS = [
  'جانفي', 'فيفري', 'مارس', 'أفريل', 'ماي', 'جوان',
  'جويلية', 'أوت', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
]
const WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']

const bare = (s: string) => s.replace(/[أإآ]/g, 'ا').replace(/[ًٌٍَُِّْ]/g, '')
const MONTH_LOOKUP: Record<string, number> = Object.fromEntries(
  [
    ...MONTHS.map((m, i) => [bare(m), i] as const),
    ...['يناير', 'فبراير', 'مارس', 'ابريل', 'مايو', 'يونيو', 'يوليو', 'اغسطس', 'سبتمبر', 'اكتوبر', 'نوفمبر', 'ديسمبر'].map(
      (m, i) => [m, i] as const,
    ),
  ],
)

/** Dates are typed as free text in admin, sometimes without a year. */
export function parseDate(text?: string | null, ref?: string | null): Date | null {
  if (!text) return null
  const value = bare(westernDigits(text))
  if (/^\s*\d{4}-\d{2}-\d{2}/.test(value)) {
    const [y, m, d] = value.trim().slice(0, 10).split('-').map(Number)
    return new Date(y, m - 1, d)
  }
  const month = value.split(/[\s،,]+/).map((w) => MONTH_LOOKUP[w]).find((m) => m !== undefined)
  const day = value.replace(/\d{4}/g, '').match(/\d{1,2}/)?.[0]
  if (month === undefined || !day) return null
  const year = value.match(/\d{4}/)?.[0]
  if (year) return new Date(Number(year), month, Number(day))
  const now = ref ? new Date(ref) : new Date()
  const options = [-1, 0, 1].map((o) => new Date(now.getFullYear() + o, month, Number(day)))
  const weekday = WEEKDAYS.findIndex((w) => value.includes(bare(w)))
  const matching = weekday >= 0 ? options.filter((d) => d.getDay() === weekday) : []
  const pool = matching.length ? matching : options
  return pool.sort((a, b) => Math.abs(+a - +now) - Math.abs(+b - +now))[0]
}

export const formatDate = (d: Date, withWeekday = true) =>
  `${withWeekday ? `${WEEKDAYS[d.getDay()]} ` : ''}${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`

const startOfToday = () => {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

export function eventDate(e: EventItem): Date | null {
  if (e.startsAt) {
    const d = new Date(e.startsAt)
    if (!Number.isNaN(+d)) return d
  }
  return parseDate(e.date)
}

/** Status follows the date, never the wording of the poster. */
export function isPast(date: Date | null): boolean {
  if (!date) return false
  const day = new Date(date)
  day.setHours(0, 0, 0, 0)
  return day < startOfToday()
}

/** "09:0 صباحا" → "09:00 صباحًا" */
export const formatTime = (t?: string | null) =>
  westernDigits((t || '').trim())
    .replace(/^(\d{1,2}):(\d)(?!\d)/, '$1:$20')
    .replace(/^(\d{1,2})(?=\s)/, '$1:00')
    .replace(/صباحا(?!ً)/, 'صباحًا')
    .replace(/مساءا?(?!ً)/, 'مساءً')

export function splitEvents(events: EventItem[]) {
  const dated = events.map((event) => ({ event, date: eventDate(event) }))
  const upcoming = dated
    .filter((x) => !isPast(x.date))
    .sort((a, b) => +(a.date ?? Infinity) - +(b.date ?? Infinity))
  const past = dated.filter((x) => isPast(x.date)).sort((a, b) => +b.date! - +a.date!)
  return { upcoming, past }
}

export const courseDate = (c: CourseAnnouncement) => parseDate(c.startDate, c.createdAt)

export type CourseStatus = 'open' | 'few' | 'full' | 'closed' | 'ended'

export function courseStatus(c: CourseAnnouncement): CourseStatus {
  if (isPast(parseDate(c.endDate, c.createdAt) ?? courseDate(c))) return 'ended'
  if (!c.registrationOpen) return 'closed'
  const left = seatsLeft(c)
  if (left !== null && left <= 0) return 'full'
  if (left !== null && left <= 5) return 'few'
  return 'open'
}

export const seatsLeft = (c: CourseAnnouncement) =>
  c.capacity != null && c.registrationCount != null ? c.capacity - c.registrationCount : null

export const announcementDate = (a: Announcement) => parseDate(a.publishedAt)

/* ——— Statistics ——— */

const STAT_ORDER = ['registrations', 'brands', 'academies', 'visitors']
export function orderedStats(stats: PlatformStat[]) {
  const rank = (s: PlatformStat) => {
    const i = STAT_ORDER.indexOf(s.key || '')
    return i < 0 ? 9 : i
  }
  return [...stats]
    .sort((a, b) => rank(a) - rank(b))
    .map((s) => ({ ...s, label: s.key === 'registrations' ? 'حسابات مسجّلة' : s.label }))
}

/** A verbatim line from a founder's published story: skips short headings. */
export function storyQuote(story?: string | null, max = 260): string {
  const lines = plainText(story).split('\n').map((l) => l.trim())
  const line = lines.find((l) => l.length >= 60 && !/^\d+\s*-/.test(l))
  return line ? firstSentence(line, max) : ''
}
