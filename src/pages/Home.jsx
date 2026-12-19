import { useCampus }   from '../context/CampusContext'
import Hero          from '../sections/Hero'
import NewsTicker    from '../components/NewsTicker'
import CampusWelcome from '../sections/CampusWelcome'
import Programs      from '../sections/Programs'
import SchoolLife    from '../sections/SchoolLife'
import Campuses      from '../sections/Campuses'
import WhyChooseUs   from '../sections/WhyChooseUs'
import Announcements from '../sections/Announcements'
import Testimonial   from '../sections/Testimonial'
import CTABanner     from '../sections/CTABanner'
import HomeBunono    from './HomeBunono'

/* Nalugala (flagship) home — the established, structured design. */
function HomeNalugala() {
  return (
    <main className="long-page bg-cream">
      <Hero />
      <NewsTicker />
      <CampusWelcome />
      <Programs />
      <SchoolLife />
      <WhyChooseUs />
      <Campuses />
      <Announcements />
      <Testimonial />
      <CTABanner />
    </main>
  )
}

/* Each campus has its own sections below the shared hero. */
export default function Home() {
  const { campus } = useCampus()
  return campus === 'bunono' ? <HomeBunono /> : <HomeNalugala />
}
