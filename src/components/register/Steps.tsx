import { joinSteps } from '../../data/platformContent'
import { plainText } from '../../lib/format'

/** The four real steps from request to activation. */
export default function Steps() {
  return (
    <ol className="cols sm:grid-cols-2 lg:grid-cols-4">
      {joinSteps.map((s, i) => (
        <li key={s.step} className="border-t border-navy pt-4">
          <span className="text-[15px] text-muted">الخطوة {i + 1}</span>
          <h3 className="h3">{s.title}</h3>
          <p className="mt-2 text-muted">{plainText(s.body)}</p>
        </li>
      ))}
    </ol>
  )
}
