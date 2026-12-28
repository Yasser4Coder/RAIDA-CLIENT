import { Link } from 'react-router-dom'
import Logo from '../ui/Logo'
import { contact, footerGroups } from '../../data/nav'

export default function Footer() {
  return (
    <footer className="site on-navy border-t border-ivory/18 bg-navy text-ivory">
      <div className="wrap pb-6 pt-12 lg:pb-8 lg:pt-24">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-x-8">
          <div className="lg:col-span-4">
            <Logo variant="light" size="lg" />
            <p className="h3 mt-4 max-w-[14em] lg:mt-6">حيث تلتقي الطموحات بالخبرات والفرص</p>
            <address className="mt-4 not-italic lg:mt-8">
              <ul>
                {contact.phones.map((p) => (
                  <li key={p.tel}>
                    <a href={`tel:${p.tel}`} className="tlink no-underline!"><bdi dir="ltr">{p.label}</bdi></a>
                  </li>
                ))}
                <li><a href={`mailto:${contact.email}`} className="tlink"><bdi>{contact.email}</bdi></a></li>
                <li className="pt-1 opacity-80">{contact.place}</li>
              </ul>
            </address>
          </div>

          <nav aria-label="روابط الموقع" className="grid grid-cols-2 gap-x-6 gap-y-6 lg:col-span-8 lg:grid-cols-4">
            {footerGroups.map((group) => (
              <div key={group.title}>
                <h2 className="text-base font-semibold">{group.title}</h2>
                <ul className="mt-3">
                  {group.links.map((link) => (
                    <li key={link.to}>
                      <Link to={link.to} className="flex min-h-11 items-center text-base text-ivory/80 transition-colors duration-150 hover:text-gold-light">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-8 flex lg:mt-14 flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-ivory/18 pt-6 text-[15px] text-ivory/80">
          <p>رائدة من ابتكار وإنشاء <span className="font-semibold text-ivory">SOS Group</span></p>
          <div className="flex flex-wrap items-center gap-x-6">
            <Link to="/privacy" className="flex min-h-11 items-center hover:text-gold-light">سياسة الخصوصية</Link>
            <Link to="/terms" className="flex min-h-11 items-center hover:text-gold-light">شروط الاستخدام</Link>
            <span>© {new Date().getFullYear()} RAIDA</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
