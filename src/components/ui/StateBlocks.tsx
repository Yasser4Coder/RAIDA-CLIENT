import type { ReactNode } from 'react'
import Button from './Button'

export function LoadingBlock({ label = 'جارٍ التحميل' }: { label?: string }) {
  return (
    <div role="status" className="py-16 text-base text-muted">
      <p className="border-t border-line pt-6">{label}…</p>
    </div>
  )
}

export function ErrorBlock({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="border-t border-line py-10">
      <p className="text-lg font-semibold text-navy">تعذّر تحميل المحتوى</p>
      <p className="mt-1 max-w-md text-base text-muted">{message}</p>
      {onRetry ? (
        <Button variant="outline" className="mt-5" onClick={onRetry}>
          أعيدي المحاولة
        </Button>
      ) : null}
    </div>
  )
}

export function EmptyBlock({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="border-y border-line py-10">
      <p className="h3">{title}</p>
      {children && <div className="mt-2 max-w-xl text-muted">{children}</div>}
    </div>
  )
}
