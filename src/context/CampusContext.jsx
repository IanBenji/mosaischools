import { createContext, useContext, useState, useRef, useCallback, useEffect } from 'react'
import {
  CAMPUSES, DEFAULT_CAMPUS, CAMPUS_STORAGE_KEYS,
  readCampusChoice, saveCampusChoice,
} from '../lib/campus'

const CampusContext = createContext(null)

const SWAP_AT   = 450   // ms — swap content while the curtain covers the screen
const CLEAR_AT  = 950   // ms — remove the curtain once it has wiped away

/* Site-wide active campus. Defaults to the flagship (Nalugala); the visitor
 * picks their campus from the first-visit popup or the Navbar switcher, and the
 * choice is saved in the browser (see readCampusChoice in lib/campus.js).
 *
 * The saved choice is read synchronously in the state initialisers, so the very
 * first render already shows the visitor's campus: no flash of the default
 * campus, and no popup for someone who has already chosen.
 *
 * `chosen` records whether an explicit choice exists — the picker popup only
 * appears while it is false. Switching plays a brief campus-coloured curtain
 * wipe (see CampusTransition); `switching` holds the incoming slug meanwhile. */
export function CampusProvider({ children }) {
  const [campus, setCampusState] = useState(() => readCampusChoice() ?? DEFAULT_CAMPUS)
  const [chosen, setChosen]       = useState(() => readCampusChoice() !== null)
  const [switching, setSwitching] = useState(null)   // incoming slug during the wipe
  const timers = useRef([])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  /* Persist + switch to a campus. Used by both the picker and the navbar. Always
   * records the choice (so the popup stops appearing) even when the visitor picks
   * the campus they are already viewing; only plays the wipe when it changes. */
  const chooseCampus = useCallback((slug) => {
    if (!CAMPUSES[slug]) return
    saveCampusChoice(slug)   // if storage is blocked this lasts for the visit only
    setChosen(true)
    if (slug === campus) return
    setSwitching(slug)
    timers.current.forEach(clearTimeout)
    timers.current = [
      setTimeout(() => setCampusState(slug), SWAP_AT),
      setTimeout(() => setSwitching(null), CLEAR_AT),
    ]
  }, [campus])

  /* A choice made in another tab applies here too, without the curtain, so two
   * open tabs never disagree about which campus the family is at. */
  useEffect(() => {
    function onStorage(e) {
      if (e.key !== null && !CAMPUS_STORAGE_KEYS.includes(e.key)) return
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
        chosen,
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
