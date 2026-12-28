import { useMemo } from 'react'
import Hero from '../components/home/Hero'
import {
  AcademiesSection, AnnouncementsSection, BrandsSection, CommunitySection, EventsSection, ExpertsSection, FinalCTA,
  MembershipSection, MembersSection, OriginSection, PartnersSection, QuickPaths, ServicesSection, StatsBand, StorySection,
} from '../components/home/Sections'
import SeoHead from '../components/seo/SeoHead'
import { useAsyncData } from '../hooks/useAsyncData'
import { catalogApi } from '../lib/catalog'
import { completeness, loadMembers, realBio, realImage } from '../lib/format'
import { organizationJsonLd, routeSeo, websiteJsonLd } from '../lib/seo'

export default function HomePage() {
  const { data: stats } = useAsyncData(() => catalogApi.stats(), [])
  const { data: announcements } = useAsyncData(() => catalogApi.announcements(), [])
  const { data: members } = useAsyncData(() => loadMembers(), [])
  const { data: brands } = useAsyncData(() => catalogApi.brands({ limit: 8 }), [])
  const { data: events } = useAsyncData(() => catalogApi.events({ limit: 100 }), [])
  const { data: stories } = useAsyncData(() => catalogApi.successStories(), [])
  const { data: partners } = useAsyncData(() => catalogApi.partners(), [])
  const { data: plans, loading: plansLoading } = useAsyncData(() => catalogApi.plans(), [])

  const { featured, experts, academies } = useMemo(() => {
    const all = members ?? []
    // Only profiles with a real photo and a real biography lead the page.
    const featured = all
      .filter((m) => m.plan !== 'ACADEMY' && realImage(m.image) && realBio(m.bio))
      // Founders first, then the fullest profile.
      .sort(
        (a, b) =>
          Number(b.plan === 'BUSINESS') - Number(a.plan === 'BUSINESS') ||
          realBio(b.bio).length - realBio(a.bio).length,
      )
      .slice(0, 4)
    const shown = new Set(featured.map((m) => m.id))
    const allExperts = all.filter((m) => m.plan === 'EXPERT').sort((a, b) => completeness(b) - completeness(a))
    const fresh = allExperts.filter((m) => !shown.has(m.id))
    return {
      featured,
      experts: (fresh.length >= 3 ? fresh : allExperts).slice(0, 4),
      academies: all.filter((m) => m.plan === 'ACADEMY').slice(0, 2),
    }
  }, [members])

  const brandList = brands?.data ?? []

  return (
    <div className="home">
      <SeoHead
        title={routeSeo.home.title}
        description={routeSeo.home.description}
        path={routeSeo.home.path}
        image="/media/share.jpg"
        keywords={[...routeSeo.home.keywords]}
        jsonLd={[organizationJsonLd(), websiteJsonLd()]}
      />
      <Hero />
      <StatsBand stats={stats ?? []} />
      <AnnouncementsSection items={announcements ?? []} />
      <QuickPaths />
      <CommunitySection />
      <MembersSection members={featured} />
      <ExpertsSection experts={experts} />
      <AcademiesSection academies={academies} />
      <BrandsSection brands={brandList} />
      <ServicesSection />
      <EventsSection events={events?.data ?? []} />
      <StorySection stories={stories ?? []} brands={brandList} skipFounderId={featured[0]?.id} />
      <PartnersSection partners={partners ?? []} />
      <MembershipSection plans={plans} loading={plansLoading} />
      <OriginSection />
      <FinalCTA />
    </div>
  )
}
