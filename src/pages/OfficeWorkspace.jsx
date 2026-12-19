import { useEffect, useState } from 'react'
import {
  Archive, ArrowUpRight, CalendarDays, CalendarRange, CheckCircle2, FileText, Files, GraduationCap,
  History, LayoutGrid, LogOut, Megaphone, Newspaper, Pencil, Plus, Radio, Search,
} from 'lucide-react'
import Photo from '../components/Photo'
import Tooltip from '../components/Tooltip'
import crest from '../assets/mosailogo-removebg-preview.png'
import { lastDay, publicationState, schoolDay } from '../lib/publication'
import OfficeEditor from './OfficeEditor'

const kinds = {
  announcements: { label: 'News & Announcements', single: 'notice', Icon: Megaphone, url: '/news', hint: 'Post a notice or pin it to the homepage' },
  terms: { label: 'Term Dates', single: 'term', Icon: CalendarRange, url: '/calendar', hint: 'Set opening dates, closing dates and holidays' },
  events: { label: 'Events', single: 'event', Icon: CalendarDays, url: '/calendar', hint: 'Add an event to the school calendar' },
  documents: { label: 'Forms & Downloads', single: 'document', Icon: Files, url: '/downloads', hint: 'Upload a file and give it a name' },
  scholarships: { label: 'Scholarships', single: 'scholarship', Icon: GraduationCap, url: '/scholarships', hint: 'Share eligibility and application deadlines' },
  articles: { label: 'School Articles', single: 'article', Icon: Newspaper, url: '/news', hint: 'Write a story and choose a cover photo' },
  homepage: { label: 'Homepage Updates', single: 'headline', Icon: Radio, url: '/', hint: 'Add a headline to the scrolling news strip' },
}
const tools = {
  archive: { label: 'Archive', Icon: Archive },
  history: { label: 'Activity', Icon: History },
}
const tabs = { all: { label: 'All updates', Icon: LayoutGrid }, ...kinds, ...tools }
const campuses = { both: 'Both campuses', nalugala: 'Nalugala', bunono: 'Bunono' }
const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Kampala' })
const timestamp = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Kampala' })

function Activity({ entries }) {
  return <section className="office-panel office-updates">
    <div className="office-row"><h2>Recent changes</h2><small>Uganda time</small></div>
    {entries.length ? <ul>{entries.map(entry => (
      <li key={entry.id}>
        <History size={18} />
        <div><h3>{entry.title}</h3><small>{entry.action} · {entry.username} · {timestamp.format(entry.changed)}</small></div>
      </li>
    ))}</ul> : <p className="office-empty">Changes made by staff will appear here.</p>}
  </section>
}

export default function OfficeWorkspace({ session, command }) {
  const [tab, setTab] = useState('all')
  const [editing, setEditing] = useState(null)
  const [dirty, setDirty] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [campus, setCampus] = useState('')
  const { items, username } = session
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('')
  const [day, setDay] = useState(schoolDay)
  const archive = tab === 'archive'
  const shown = items.filter(item => {
    const state = publicationState(item, day)
    const { title, campus: scope } = item.fields
    return archive === (state === 'Archived') && (archive || tab === 'all' || tab === item.kind)
      && (!filter || state === filter) && (!campus || scope === 'both' || campus === scope)
      && title.toLowerCase().includes(query.trim().toLowerCase())
  })

  useEffect(() => {
    const timer = setInterval(() => setDay(schoolDay()), 30000)
    return () => clearInterval(timer)
  }, [])

  function clearFilters() {
    setCampus('')
    setQuery('')
    setFilter('')
  }

  useEffect(() => {
    if (!dirty) return
    const warn = e => { e.preventDefault(); e.returnValue = true }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  function navigate(target, item = null) {
    if (busy || (dirty && !window.confirm('Discard unsaved changes?'))) return
    setDirty(false)
    setEditing(item)
    setTab(target)
    setMessage('')
    setError('')
    clearFilters()
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  async function submit(action, data, notice) {
    if (busy) return
    if (action === 'logout' && dirty && !window.confirm('Discard unsaved changes and sign out?')) return
    setBusy(true)
    setError('')
    setMessage('')
    try {
      await command(action, data)
      if (action !== 'logout') {
        setDirty(false)
        setEditing(null)
        clearFilters()
        setMessage(notice)
      }
    } catch (err) {
      setError(err.reason ? err.message : 'Could not confirm the change. Check your connection and refresh before retrying.')
    } finally {
      setBusy(false)
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
  }
  function menu(keys) {
    return keys.map(key => {
      const { label, Icon } = tabs[key]
      return (
        <button key={key} type="button" aria-current={tab === key ? 'page' : undefined} onClick={() => navigate(key)}>
          <Icon size={19} />{label}
        </button>
      )
    })
  }
  const start = kind => navigate(kind, { kind, fields: { campus: campus || 'both' } })
  const pinned = items.filter(i => i.kind === 'announcements' && i.fields.pinned && publicationState(i, day) !== 'Archived')
  return (
    <div className="office office-workspace">
      <header className="office-bar">
        <div className="office-brand"><Photo src={crest} alt="" loading="eager" /><div>MOSAI Schools<small>School office</small></div></div>
        <span className="office-user">{username}</span>
        <a className="office-back" href="/" target="_blank" rel="noopener noreferrer">View website <ArrowUpRight size={17} /></a>
        <button className="office-btn" type="button" disabled={busy} onClick={() => submit('logout', {})}><LogOut size={16} /> Sign out</button>
      </header>
      <div className="office-grid">
        <nav className="office-nav" aria-label="Office tools">
          <select aria-label="Choose an office tool" value={tab} onChange={e => navigate(e.target.value)}>
            {Object.entries(tabs).map(([key, { label }]) => <option key={key} value={key}>{label}</option>)}
          </select>
          <p>Website</p>
          {menu(['all', ...Object.keys(kinds)])}
          <p>Records</p>
          {menu(Object.keys(tools))}
        </nav>
        <main className="office-main">
          {message && <p role="status" className="office-success"><CheckCircle2 size={19} />{message}</p>}
          {error && <p role="alert" className="office-error">{error}</p>}
          {editing
            ? <OfficeEditor item={editing} category={kinds[editing.kind]} busy={busy} onDirty={() => setDirty(true)} close={() => navigate(tab)} submit={submit} />
            : <>
              <h1>{tab === 'all' ? 'School updates' : tabs[tab].label}</h1>
              {tab === 'history' ? <Activity entries={session.history} /> : <>
                {archive ? <p className="office-muted mb-5">Expired and archived items are hidden from families. Open an item to restore or delete it.</p>
                  : <div className={'office-quick' + (tab === 'all' ? '' : ' office-quick--single')}>
                    {(tab === 'all' ? ['announcements', 'events', 'documents'] : [tab]).map(key => {
                      const { single, Icon, hint } = kinds[key]
                      return <button key={key} className={'office-panel office-quick__' + key} type="button" onClick={() => start(key)}>
                        <span><Icon size={23} /></span><div>New {single}<small>{hint}</small></div><Plus size={19} />
                      </button>
                    })}
                  </div>}
                {tab === 'homepage' && <section className="office-panel office-featured">
                  <h2>Featured notices</h2>
                  <p className="office-muted">Pin a notice to put it first on the homepage and News page.</p>
                  {pinned.map(item => <button type="button" key={item.id} className="office-text"
                    onClick={() => navigate('announcements', item)}><Pencil size={16} /> {item.fields.title}</button>)}
                  <button type="button" className="office-text" onClick={() => navigate('announcements')}>Manage notices <ArrowUpRight size={17} /></button>
                </section>}
                <section className="office-panel office-updates">
                  <div className="office-row">
                    <label className="office-input"><Search size={18} /><input type="search" value={query} onChange={e => setQuery(e.target.value)}
                      placeholder="Search by title" aria-label="Search by title" /></label>
                    {!archive && <select aria-label="Filter by status" value={filter} onChange={e => setFilter(e.target.value)}>
                      <option value="">All statuses</option><option>Published</option><option>Draft</option><option>Scheduled</option>
                    </select>}
                    {tab !== 'documents' && <select value={campus} onChange={e => setCampus(e.target.value)} aria-label="Filter by campus">
                      <option value="">All campuses</option><option value="nalugala">Nalugala</option><option value="bunono">Bunono</option>
                    </select>}
                  </div>
                  {shown.length ? <ul>{shown.map(item => {
                    const { Icon } = kinds[item.kind]
                    const state = publicationState(item, day)
                    const last = lastDay(item.kind, item.fields)
                    const timing = state === 'Scheduled' ? 'Starts ' + item.fields.publishOn
                      : last && state === 'Published' ? 'Through ' + last : dateFormat.format(item.changed)
                    return <li key={item.id}>
                      <Icon size={20} />
                      <div><h3>{item.fields.title}</h3><small>{campuses[item.fields.campus]} · {timing}</small></div>
                      <span className={'office-state office-state--' + state}>{state}</span>
                      <Tooltip text={archive ? 'Restore or delete' : 'Edit or archive'}>
                        <button type="button" className="office-btn" aria-label={'Edit ' + item.fields.title} onClick={() => navigate(tab, item)}><Pencil size={16} /></button>
                      </Tooltip>
                    </li>
                  })}</ul> : <div className="office-empty">
                    <FileText size={32} /><h3>{query || campus || filter ? 'No matching updates' : 'Nothing here yet'}</h3>
                    {(query || campus || filter) && <button type="button" className="office-text" onClick={clearFilters}>Clear filters</button>}
                  </div>}
                </section>
              </>}
            </>}
        </main>
      </div>
    </div>
  )
}
