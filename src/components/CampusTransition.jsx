import { CAMPUSES, CAMPUS_JOURNEY_MS } from '../lib/campus'
import { useCampus } from '../context/CampusContext'
import './campus-transition.css'
import { SchoolBuilding, SchoolBus } from './SchoolArt'

function CampusLandscape() {
  return (
    <>
      <svg className="journey-hills" viewBox="0 0 1200 260" preserveAspectRatio="none" aria-hidden="true">
        <path fill="#82C6B5" d="M0 56Q135 -17 351 95T750 93T1200 44V260H0Z"/>
        <path fill="#4CABA0" d="M0 88Q176 163 438 104T842 106T1200 81V260H0Z"/>
        <path fill="#A7CE69" d="M0 128Q199 79 536 173T1200 122V260H0Z"/>
        <path fill="#5AAB68" d="M0 191Q138 223 607 178T1200 162V260H0Z"/>
        <path fill="#2D835E" d="M0 210Q356 188 660 224T1200 191V260H0Z"/>
      </svg>
      <SchoolBuilding className="journey-school" />
      <div className="journey-road" />
      <SchoolBus className="journey-bus" />
    </>
  )
}

export default function CampusTransition() {
  const { switching } = useCampus()
  if (!switching) return null
  const next = CAMPUSES[switching]
  return (
    <div key={switching} className={`campus-journey campus-journey--${switching}`}
      style={{ '--travel-time': `${CAMPUS_JOURNEY_MS}ms` }}>
      <div className="journey-sun" />
      <div className="journey-cloud journey-cloud--left" />
      <div className="journey-cloud journey-cloud--right" />
      <div className="journey-greeting" role="status">
        <span>Welcome to</span>
        <strong>{next.name} Campus</strong>
        <svg viewBox="0 0 300 14" aria-hidden="true">
          <path d="M3 11Q102 -4 293 5Q306 10 291 11Q145 6 4 14Z" fill="currentColor"/>
        </svg>
      </div>
      <CampusLandscape />
    </div>
  )
}
