import Tooltip from '../components/Tooltip'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Download, ExternalLink, FileText, FolderOpen, Link2, Search, X } from 'lucide-react'
import { useCampus } from '../context/CampusContext'
import useContent from '../hooks/useContent'
import { groupDocuments, formatDateShort } from '../lib/schoolData'
import { trackEvent } from '../lib/analytics'
import PageHeader from '../components/PageHeader'
import { NAL } from '../assets/nalugala-campus'
import { BUN } from '../assets/bunono'
import { LoadingRows, EmptyState, StaleNotice } from '../components/DataState'

function DocumentRow({ doc, category }) {
  const { campus } = useCampus()
  const viewable = ['LINK', 'PAGE'].includes(doc.fileType)
  const internal = doc.fileType === 'PAGE' && doc.url.startsWith('/')
  const Wrapper = internal ? Link : 'a'
  const linkProps = internal
    ? { to: doc.url }
    : { href: doc.url, target: '_blank', rel: 'noreferrer', download: viewable ? undefined : '' }
  const Icon = viewable ? Link2 : FileText
  const Action = internal ? ArrowRight : viewable ? ExternalLink : Download
  return (
    <li>
      <Tooltip text={viewable ? "Open this resource" : "Download " + [doc.fileType, doc.size].filter(Boolean).join(" · ")}>
        <Wrapper
          {...linkProps}
          onClick={() => trackEvent('document_open', { title: doc.title, campus })}
          className="group flex items-start gap-3 px-4 py-5 transition-colors hover:bg-gray-50 sm:items-center sm:gap-5 sm:p-6"
        >
          <span className={`hidden h-14 w-14 shrink-0 place-items-center rounded-2xl sm:grid ${campus === 'bunono' ? 'bg-mosai-red-light text-mosai-red' : 'bg-mosai-blue-light text-mosai-blue'}`}>
            <Icon aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1 break-words">
            <span className="block font-heading text-lg font-extrabold leading-tight text-gray-900 group-hover:underline">{doc.title}</span>
            {doc.summary && <span className="mt-1 block text-sm leading-relaxed text-gray-600">{doc.summary}</span>}
            <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
              <span className="font-bold text-mosai-red">{category}</span>
              <span>{doc.fileType}{doc.size && ' · ' + doc.size}</span>
              {doc.updated && <span>Updated {formatDateShort(doc.updated)}</span>}
            </span>
          </span>
          <span className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full p-3 font-heading text-sm font-bold sm:px-5 ${campus === 'bunono' ? 'bg-cream text-mosai-red' : 'bg-mist text-mosai-blue'}`}>
            <span className="sr-only md:not-sr-only">{viewable ? 'Open' : 'Download'}</span>
            <Action size={18} aria-hidden="true" />
          </span>
        </Wrapper>
      </Tooltip>
    </li>
  )
}

function DocumentList({ groups }) {
  const { campus } = useCampus()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const terms = query.trim().toLowerCase().split(/\s+/)
  const all = groups.flatMap(group => group.docs.map(doc => ({ doc, category: group.category })))
  const results = all.filter(row => {
    if (category && row.category !== category) return false
    const { title, summary, fileType } = row.doc
    const content = [row.category, title, summary, fileType].join(' ').toLowerCase()
    return terms.every(term => content.includes(term))
  })

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-heading text-3xl font-extrabold tracking-tight text-gray-900">Document library</h2>
        <div className="flex w-full items-center gap-3 rounded-2xl border border-gray-200 bg-white px-4 shadow-sm focus-within:ring-2 focus-within:ring-mosai-blue sm:w-80">
          <Search size={19} className="shrink-0 text-gray-500" aria-hidden="true" />
          <input type="search" aria-label="Search documents" placeholder="Search forms, fees and more"
            value={query} onChange={e => setQuery(e.target.value)}
            className="h-12 min-w-0 flex-1 bg-transparent text-sm text-gray-900 placeholder:text-gray-500 focus:outline-none [&::-webkit-search-cancel-button]:hidden" />
          {query && <button type="button" className="-mr-2 grid h-11 w-9 place-items-center text-gray-600" aria-label="Clear search" onClick={() => setQuery('')}><X size={17} /></button>}
        </div>
      </div>
      <div className="mb-5 mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        {[{ category: '', docs: all }, ...groups].map(group => (
          <button type="button" key={group.category} aria-pressed={category === group.category} onClick={() => setCategory(group.category)}
            className={`min-h-11 rounded-full px-4 font-heading text-sm font-extrabold transition-colors ${category === group.category
              ? (campus === 'bunono' ? 'bg-mosai-red text-white' : 'bg-mosai-blue-dark text-white')
              : 'border border-gray-200 bg-white text-gray-700 hover:border-gray-400'}`}>
            {group.category || 'All'} <span className="ml-1 text-xs opacity-80">{group.docs.length}</span>
          </button>
        ))}
      </div>
      <p className="sr-only" role="status">{results.length} documents found</p>
      {results.length ? (
        <ul className="divide-y divide-gray-100 overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">
          {results.map(row => <DocumentRow key={row.doc.id} {...row} />)}
        </ul>
      ) : (
        <div className="rounded-3xl bg-white p-8 text-center text-gray-700">
          <p>No documents match this search.</p>
          <button type="button" className="mt-2 p-2 font-bold text-mosai-red underline" onClick={() => { setQuery(''); setCategory('') }}>Show all documents</button>
        </div>
      )}
    </>
  )
}

export default function Downloads() {
  const { campus, campusInfo } = useCampus()
  const documents = useContent('documents')
  const groups = groupDocuments(documents.rows, campus)
  const bunono = campus === 'bunono'
  const photo = bunono ? BUN.verandas : NAL.classVeranda
  return (
    <main className={bunono ? 'bg-cream' : 'bg-mist'}>
      <PageHeader
        crumb="Downloads" title="Forms &" accentWord="Downloads"
        subtitle={`Find the fee structure, uniforms, class requirements and application forms for ${campusInfo.name} Campus. Save a copy to read offline.`}
        image={photo.img} imageAlt={photo.alt} position="center 48%"
      >
        <a className="page-action" href="#documents"><FolderOpen /> Browse documents</a>
        <Link className="page-action page-action--outline" to="/admissions#apply">Apply online <ArrowRight /></Link>
      </PageHeader>
      <section data-school-section="" id="documents" aria-label="Document library" className="mx-auto max-w-6xl px-5 py-10 sm:px-6 md:py-14 lg:px-8">
        {documents.loading ? <LoadingRows count={4} bunono={bunono} /> : groups.length
          ? <DocumentList groups={groups} key={campus} />
          : <EmptyState icon={FolderOpen} title="Documents are being prepared" bunono={bunono}>
              <p>Find fees and requirements on the <Link className="underline" to="/admissions">admissions page</Link> or explore <Link className="underline" to="/programs">our classes</Link>.</p>
            </EmptyState>}
        {documents.error && <StaleNotice bunono={bunono} />}
        <aside className="mt-9 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-white p-6 sm:p-8">
          <div className="max-w-xl text-gray-700">
            <h2 className="font-heading text-xl font-extrabold text-gray-900">Need a printed copy?</h2>
            <p className="mt-2 text-sm leading-relaxed">Bring completed forms to the school office. If you can’t print at home, collect a copy at the gate or call <a href={'tel:' + campusInfo.phone} className="font-bold underline">{campusInfo.phone}</a> for help.</p>
          </div>
          <Link to="/contact" className="inline-flex items-center gap-2 py-3 font-bold text-mosai-red hover:underline">Ask for a document <ArrowRight size={17} /></Link>
        </aside>
      </section>
    </main>
  )
}
