import { Link } from 'react-router-dom'
import { useCampus } from '../context/CampusContext'

// Only ordinary in-tab visits to a different campus play the journey.
export default function CampusLink({ slug, ...props }) {
  const { campus, chooseCampus } = useCampus()
  function visit(event) {
    if (campus === slug || event.defaultPrevented || event.button !== 0 ||
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    chooseCampus(slug, true)
  }
  return <Link {...props} to={`/campuses/${slug}`} onClick={visit} />
}
