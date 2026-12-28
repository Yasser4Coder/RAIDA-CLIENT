import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import Button from '../ui/Button'
import Logo from '../ui/Logo'
import { TextField } from '../register/Form'

export default function AdminLogin({ onSubmit }: { onSubmit: (email: string, password: string) => Promise<void> }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await onSubmit(email, password)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذّر تسجيل الدخول')
      setBusy(false)
    }
  }

  return (
    <div className="a-login">
      <aside><Logo variant="light" size="sm" /><p>إدارة المنصة والعضويات والمحتوى.</p></aside>
      <main>
        <form onSubmit={(e) => void submit(e)}>
          <h1 className="h2">دخول الإدارة</h1>
          <p className="text-muted">لفريق رائدة فقط. العضوات يدخلن من <Link to="/dashboard" className="underline underline-offset-4">صفحة الدخول</Link>.</p>
          <TextField label="البريد الإلكتروني" type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
          <TextField label="كلمة المرور" type="password" dir="ltr" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          {error && <p role="alert" className="f-error">{error}</p>}
          <Button type="submit" size="lg" className="w-full" disabled={busy}>{busy ? 'جارٍ التحقق' : 'ادخلي'}</Button>
          <Link to="/" className="d-link">العودة إلى الموقع</Link>
        </form>
      </main>
    </div>
  )
}
