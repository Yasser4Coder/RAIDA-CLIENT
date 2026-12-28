import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Button from '../components/ui/Button'
import SeoHead from '../components/seo/SeoHead'
import { TextField } from '../components/register/Form'
import { navLinks } from '../data/nav'

export default function NotFoundPage() {
  const [q, setQ] = useState('')
  const navigate = useNavigate()
  const search = (e: FormEvent) => {
    e.preventDefault()
    navigate(`/members?search=${encodeURIComponent(q.trim())}`)
  }
  return (
    <div className="wrap page-top grid gap-12 pb-20 lg:grid-cols-12 lg:gap-x-8 lg:pb-32">
      <SeoHead title="هذه الصفحة غير موجودة" path="/404" noindex />
      <div className="lg:col-span-6">
        <h1 className="h1">هذه الصفحة غير موجودة</h1>
        <p className="lead mt-4 text-muted">ربما تغيّر الرابط. ابحثي في الدليل، أو اختاري من الصفحات الرئيسية.</p>
        <form onSubmit={search} className="mt-8 flex items-end gap-3">
          <TextField className="flex-1" label="ابحثي في الدليل" type="search" required value={q} onChange={(e) => setQ(e.target.value)} />
          <Button type="submit" size="lg">ابحثي</Button>
        </form>
      </div>
      <ul className="rows self-start lg:col-span-5 lg:col-start-8">
        {navLinks.map((l) => (
          <li key={l.to}><Link to={l.to} className="flex min-h-14 items-center font-display text-lg font-medium hover:text-gold-ink">{l.label}</Link></li>
        ))}
      </ul>
    </div>
  )
}
