import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Minus, Plus } from 'lucide-react'
import PageSeo from '../components/seo/PageSeo'
import ServiceRequestForm from '../components/ui/ServiceRequestForm'
import { PageHead } from '../components/register/Page'
import { serviceDomains } from '../data/platformContent'

export default function ServicesDirectoryPage() {
  const [params] = useSearchParams()
  const [open, setOpen] = useState(params.get('field') || serviceDomains[0].key)
  const [service, setService] = useState('')

  const pick = (item: string) => {
    setService(item)
    if (window.matchMedia('(max-width: 1023px)').matches) document.getElementById('request')?.scrollIntoView({ block: 'start' })
  }

  return (
    <>
      <PageSeo page="services" crumb="الخدمات" />
      <PageHead title="صفي احتياجكِ، ونوجّهه إلى الخبيرة المناسبة">
        <p>يصل طلبكِ إلى إدارة رائدة، ثم إلى من يناسبه في الشبكة. تُطبَّق عمولة رائدة عند إتمام الخدمة فقط.</p>
      </PageHead>
      <div className="wrap grid gap-14 pb-20 lg:grid-cols-12 lg:gap-x-8 lg:pb-32">
        <section className="lg:col-span-5 lg:pe-6">
          <h2 className="h3 mb-4">المجالات</h2>
          <div className="rows">
            {serviceDomains.map((d) => {
              const expanded = open === d.key
              return (
                <div key={d.key}>
                  <h3>
                    <button
                      type="button"
                      aria-expanded={expanded}
                      aria-controls={`field-${d.key}`}
                      onClick={() => setOpen(expanded ? '' : d.key)}
                      className="h3 flex min-h-16 w-full items-center justify-between gap-4 py-3 text-right"
                    >
                      {d.title}
                      {expanded ? <Minus className="h-5 w-5 shrink-0" aria-hidden /> : <Plus className="h-5 w-5 shrink-0" aria-hidden />}
                    </button>
                  </h3>
                  <ul id={`field-${d.key}`} hidden={!expanded} className="pb-5">
                    {d.items.map((item) => (
                      <li key={item}>
                        <button
                          type="button"
                          aria-pressed={service === item}
                          onClick={() => pick(item)}
                          className={`min-h-11 w-full rounded-[4px] px-3 text-right transition-colors duration-150 ${
                            service === item ? 'bg-rose font-semibold' : 'hover:bg-sand'
                          }`}
                        >
                          {item}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>
        </section>
        <section id="request" className="scroll-mt-24 lg:col-span-7">
          <h2 className="h2 mb-6">طلب خدمة</h2>
          <ServiceRequestForm presetService={service} />
        </section>
      </div>
    </>
  )
}
