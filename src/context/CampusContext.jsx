import { useLocation, useNavigate } from 'react-router-dom'
import { createContext, useContext, useState, useRef, useCallback, useEffect } from 'react'
import {
  CAMPUSES, DEFAULT_CAMPUS, CAMPUS_STORAGE_KEYS, CAMPUS_JOURNEY_MS,
  readCampusChoice, saveCampusChoice,
} from '../lib/campus'

const CampusContext = createContext(null)

/* Site-wide active campus. Defaults to the flagship (Nalugala); the visitor
 * picks their campus from the first-visit popup or the Navbar switcher, and the
 * choice is saved in the browser (see readCampusChoice in lib/campus.js).
 *
 * The saved choice is read synchronously in the state initialisers, so the very
 * first render already shows the visitor's campus: no flash of the default
 * campus, and no popup for someone who has already chosen.
 *
 * `chosen` records whether an explicit choice exists — the picker popup only
 * appears while it is false. During the short journey between campuses,
 * `switching` holds the destination slug. */
export function CampusProvider({ children }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const explicit = /^\/campuses\/(nalugala|bunono)\/?$/.exec(pathname)?.[1]
  const [savedCampus, setCampusState] = useState(() => readCampusChoice() ?? DEFAULT_CAMPUS)
  const campus = explicit || savedCampus
  const [chosen, setChosen]       = useState(() => readCampusChoice() !== null)
  const [switching, setSwitching] = useState(null)
  const timers = useRef([])

  // Remember a direct campus visit when following a shared route, even without storage.
  const [previousPath, setPreviousPath] = useState(null)
  if (previousPath !== pathname) {
    setPreviousPath(pathname)
    if (explicit) {
      setCampusState(explicit)
      setChosen(true)
    }
  }
  useEffect(() => {
    if (explicit) saveCampusChoice(explicit)
  }, [explicit])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  /* Persist + switch to a campus. Used by both the picker and the navbar. Always
   * records the choice (so the popup stops appearing) even when the visitor picks
   * the campus they are already viewing. */
  const chooseCampus = useCallback((slug, openGuide = false) => {
    if (!Object.hasOwn(CAMPUSES, slug)) return
    saveCampusChoice(slug)   // if storage is blocked this lasts for the visit only
    setChosen(true)
    timers.current.forEach(clearTimeout)
    function arrive() {
      setCampusState(slug)
      if (openGuide || (explicit && slug !== campus)) navigate('/campuses/' + slug)
    }
    if (slug === campus || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setSwitching(null)
      arrive()
      return
    }
    setSwitching(slug)
    // The iris fully covers the previous page between 21% and 78%.
    timers.current = [
      setTimeout(arrive, CAMPUS_JOURNEY_MS * 0.35),
      setTimeout(() => setSwitching(null), CAMPUS_JOURNEY_MS),
    ]
  }, [campus, explicit, navigate])

  /* A choice made in another tab applies here too, without the curtain, so two
   * open tabs never disagree about which campus the family is at. */
  useEffect(() => {
    function onStorage(e) {
      if (e.key !== null && !CAMPUS_STORAGE_KEYS.includes(e.key)) return
      timers.current.forEach(clearTimeout)
      setSwitching(null)
      const saved = readCampusChoice()
      setChosen(saved !== null)
      if (saved) setCampusState(saved)
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  return (
    <CampusContext.Provider
      value={{
        campus,
        campusInfo: CAMPUSES[campus],
        chosen: Boolean(explicit) || chosen,
        chooseCampus,
        setCampus: chooseCampus,   // alias — navbar switcher
        switching,
      }}
    >
      {children}
    </CampusContext.Provider>
  )
}

export function useCampus() {
  return useContext(CampusContext)
}
