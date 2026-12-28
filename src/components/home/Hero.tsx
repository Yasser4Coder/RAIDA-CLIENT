import Button from '../ui/Button'
import { REGISTER_PATH } from '../../data/nav'
import './hero.css'

/** One full-screen photograph. The headline rests on the dark wall beside the three women. */
export default function Hero() {
  return (
    <section className="hero-scene">
      <picture>
        <source
          media="(min-width: 768px)"
          srcSet="/media/team-wide-1024.webp 1024w, /media/team-wide-1600.webp 1600w, /media/team-wide-2560.webp 2560w"
          sizes="100vw"
        />
        <img
          src="/media/team-tall-1080.webp"
          srcSet="/media/team-tall-720.webp 720w, /media/team-tall-1080.webp 1080w"
          sizes="100vw"
          alt="رائدات أعمال من مجالات مختلفة يناقشن خطة مشروع حول طاولة عمل"
          fetchPriority="high"
        />
      </picture>
      <div className="wrap rise">
        <h1>حيث تلتقي الطموحات بالخبرات والفرص</h1>
        <div className="hero-foot">
          <p>مجتمع مهني جزائري يجمع رائدات الأعمال والخبيرات والأكاديميات والعلامات.</p>
          <div className="flex flex-wrap gap-3">
            <Button to={REGISTER_PATH} size="lg" variant="gold">انضمي إلى رائدة</Button>
            <Button to="/community" size="lg" variant="glass">اكتشفي المجتمع</Button>
          </div>
        </div>
      </div>
    </section>
  )
}
