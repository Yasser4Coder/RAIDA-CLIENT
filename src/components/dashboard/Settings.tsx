import { useState } from 'react'
import Button from '../ui/Button'
import { Panel } from './parts'
import { meApi } from '../../lib/catalog'

export default function Settings({ isPublic, approved, email, onSaved, onLogout }: {
  isPublic: boolean; approved: boolean; email: string; onSaved: () => Promise<void>; onLogout: () => void
}) {
  const [pending, setPending] = useState<boolean | null>(null)
  const [error, setError] = useState<string | null>(null)
  const on = pending ?? isPublic

  const toggle = async () => {
    setPending(!on)
    setError(null)
    try {
      await meApi.updateProfile({ isPublic: !on })
      await onSaved()
    } catch (err) {
      setPending(null)
      setError(err instanceof Error ? err.message : 'تعذّر تحديث الإعداد')
      return
    }
    setPending(!on)
  }

  return (
    <div className="d-two">
      <Panel title="الظهور في الدليل">
        <div className="d-switch-row">
          <div>
            <p id="vis-label" className="font-semibold">ملفي عام</p>
            <p className="text-muted">{on ? (approved ? 'يظهر ملفكِ للزوار في دليل رائدة.' : 'يظهر ملفكِ بعد موافقة الإدارة على العضوية.') : 'ملفكِ مخفي عن الزوار.'}</p>
          </div>
          <button type="button" role="switch" aria-checked={on} aria-labelledby="vis-label" className="d-switch" onClick={() => void toggle()}><i /></button>
        </div>
        {error && <p role="alert" className="f-error mt-3">{error}</p>}
      </Panel>
      <Panel title="الدخول إلى الحساب">
        <p className="text-muted">البريد الإلكتروني</p>
        <p className="font-semibold"><bdi dir="ltr">{email}</bdi></p>
        <div className="d-btns mt-5">
          <Button to="/forgot-password" variant="outline">غيّري كلمة المرور</Button>
          <Button variant="ghost" onClick={onLogout}>تسجيل الخروج</Button>
        </div>
      </Panel>
    </div>
  )
}
