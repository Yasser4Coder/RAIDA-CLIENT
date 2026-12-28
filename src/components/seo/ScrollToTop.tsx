import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/** Start each page at the top, or at its #section once that section has loaded. */
export default function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0)
      return
    }
    const id = decodeURIComponent(hash.slice(1))
    let tries = 0
    const timer = window.setInterval(() => {
      const target = document.getElementById(id)
      if (target) target.scrollIntoView({ block: 'start' })
      if (target || ++tries > 40) window.clearInterval(timer)
    }, 100)
    return () => window.clearInterval(timer)
  }, [pathname, hash])

  return null
}
