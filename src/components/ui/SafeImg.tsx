import { useEffect, useState, type ImgHTMLAttributes, type ReactNode } from 'react'
import { safeImageSrc } from '../../lib/safe'

type SafeImgProps = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> & {
  src?: string | null
  fallback?: string
  /** Shown when there is no image, or the file fails to load. */
  placeholder?: ReactNode
}

export default function SafeImg({ src, fallback = '', alt = '', placeholder = null, ...props }: SafeImgProps) {
  const safe = safeImageSrc(src, fallback)
  const [failed, setFailed] = useState(false)
  useEffect(() => setFailed(false), [safe])
  if (!safe || failed) return <>{placeholder}</>
  return <img {...props} src={safe} alt={alt} onError={() => setFailed(true)} />
}
