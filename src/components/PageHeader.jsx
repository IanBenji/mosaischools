import { ChevronRight, House } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCampus } from '../context/CampusContext'
import Photo from './Photo'
import './page-header.css'

function PageTitle({ title, accentWord }) {
  const words = title.split(' ')
  const accent = accentWord || words.pop()
  return (
    <h1>
      {words.length > 0 && words.join(' ') + ' '}
      <span>{accent}</span>
    </h1>
  )
}

export default function PageHeader({
  crumb, parent, title, accentWord, subtitle, kicker, children,
  image, imageAlt = '', position, artwork, compact = false, editorial = false, whiteEdge = false,
}) {
  const { campus, campusInfo } = useCampus()
  const framed = campus === 'bunono' || !!artwork
  const classes = ['page-banner', 'page-banner--' + campus, compact && 'page-banner--compact',
    editorial && 'page-banner--editorial', whiteEdge && 'page-banner--white', artwork && 'page-banner--art']

  return (
    <header className={classes.filter(Boolean).join(' ')}>
      <div className="page-banner__inner">
        <nav aria-label="Breadcrumb" className="page-crumbs">
          <Link to="/"><House size={15} aria-hidden="true" /> Home</Link>
          <ChevronRight size={14} aria-hidden="true" />
          {parent && (
            <>
              <Link to={parent.to}>{parent.label}</Link>
              <ChevronRight size={14} aria-hidden="true" />
            </>
          )}
          <span aria-current="page">{crumb}</span>
        </nav>
        <div className="page-banner__copy">
          <p className="page-kicker">{kicker || campusInfo.name + ' Campus'}</p>
          <PageTitle title={title} accentWord={accentWord} />
          {subtitle && <p className="page-banner__lead">{subtitle}</p>}
          {children && <div className="page-banner__actions">{children}</div>}
        </div>
        {artwork ? (
          <div className="page-banner__art" aria-hidden="true">{artwork}</div>
        ) : (
          <div className={framed ? 'page-print' : 'page-panorama'}>
            <Photo src={image} alt={imageAlt}
              sizes={framed ? '(min-width: 1280px) 560px, (min-width: 768px) 43vw, 90vw' : '100vw'}
              style={{ objectPosition: position }} loading="eager" fetchPriority="high" />
            {framed && (
              <svg className="page-print__rays" aria-hidden="true" viewBox="0 0 70 72">
                <path d="M8 36L19 5M26 45L59 17M35 63L65 56" fill="none" stroke="#ffb619" strokeWidth="8" strokeLinecap="round" />
              </svg>
            )}
          </div>
        )}
      </div>
      <svg viewBox="0 0 1440 48" className="page-banner__edge" aria-hidden="true" preserveAspectRatio="none">
        <path d="M0 28C440 28 805 9 1090 20Q1300 30 1440 2V48H0Z" />
      </svg>
    </header>
  )
}
