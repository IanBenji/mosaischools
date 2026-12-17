import Photo from '../components/Photo'
import { useState } from 'react'
import { articles, photos, validArticle } from '../lib/articles'
import { SITE_URL, PAGES } from '../lib/seo'

const blank = {
  headline: '', category: 'School news', author: 'MOSAI Schools', slug: '', date: '',
  seoTitle: '', description: '', image: 'front', sections: [['','']], links: ['/admissions'],
}
const fields = {
  headline: 'Headline', slug: 'URL slug', category: 'Category', author: 'Byline',
  date: 'Publication date', seoTitle: 'Search title', description: 'Search description',
}

// Mirrors the spreadsheet checker. Editing is local, publishing requires a reviewed source change.
export default function ArticleEditor() {
  const [draft, setDraft] = useState(blank)
  const [error, setError] = useState('')
  const [links, setLinks] = useState(blank.links.join(', '))
  function load(data) {
    if (typeof data?.date !== 'string' || !Array.isArray(data?.sections) || !Array.isArray(data.links) ||
        !validArticle({ ...data, date: data.date || '2000-01-01' })) {
      setError('Select a MOSAI article JSON file with complete fields.')
      return
    }
    setError('')
    setDraft(Object.fromEntries(Object.keys(blank).map(key => [key,data[key]])))
    setLinks(data.links.join(', '))
  }
  function field(key,value) { setDraft(old => ({ ...old, [key]: value })) }
  const paths = links.split(',').map(v => v.trim()).filter(Boolean)
  const article = { ...draft, links: paths }
  const ready = validArticle(article) && paths.every(url => Object.hasOwn(PAGES,url))
  function download() {
    if (!ready) return
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([JSON.stringify(article,null,2)], { type: 'application/json' }))
    a.download = article.slug + '.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  const input = 'block w-full rounded border p-2 my-1 font-normal'
  return (
    <details className="rounded-2xl bg-white p-6 mb-6 text-slate-800">
      <summary className="font-bold cursor-pointer">School articles and search previews</summary>
      <p className="my-4">Edit locally. Save the reviewed JSON in src/content/articles and rebuild to publish. Keep unpublished files outside that folder. Never include private learner details.</p>
      <select aria-label="Published articles" className={input} value="" onChange={e => load(articles[e.target.value])}>
        <option value="" disabled>Load a published article</option>
        {Object.entries(articles).map(([url,a]) => <option key={url} value={url}>{a.headline}</option>)}
      </select>
      <input type="file" aria-label="Import article" accept=".json" onChange={async e => {
        const file = e.target.files[0]
        if (!file) return
        try { load(JSON.parse(await file.text())) } catch { setError('Cannot read JSON.') }
      }} />
      {error && <p role="alert">{error}</p>}
      <div className="grid sm:grid-cols-2 gap-3 my-5">
        {Object.entries(fields).map(([key,label]) => (
          <label key={key}>{label}<input className={input} type={key === 'date' ? 'date' : 'text'}
            value={draft[key]} onChange={e => field(key,e.target.value)} /></label>
        ))}
        <label>Featured photo<select className={input} value={draft.image} onChange={e => field('image',e.target.value)}>
          {Object.entries(photos).map(([id,p]) => <option key={id} value={id}>{p.cap}</option>)}
        </select></label>
      </div>
      {draft.sections.map((section,i) => <fieldset key={i} className="mb-5">
        <legend>Section {i+1}</legend>
        <input className={input} aria-label="Section heading" value={section[0]} onChange={e => field('sections',draft.sections.map((v,j) => i === j ? [e.target.value,v[1]] : v))} />
        <textarea aria-label="Section body" className={input} value={section[1]} onChange={e => field('sections',draft.sections.map((v,j) => i === j ? [v[0],e.target.value] : v))} />
        <button type="button" className="underline" onClick={() => field('sections', draft.sections.filter((_,j) => i !== j))}>Remove section</button>
      </fieldset>)}
      <button type="button" className="underline mb-3" onClick={() => field('sections',[...draft.sections,['','']])}>Add section</button>
      <label className="block">Related page paths, separated by commas<input className={input} value={links} onChange={e => setLinks(e.target.value)} /></label>
      <div className="my-6 p-5 bg-slate-50 rounded-xl break-words">
        <Photo className="w-40 rounded mb-3" src={photos[draft.image].img} alt={photos[draft.image].alt} />
        <p>{SITE_URL}/news/{draft.slug}</p>
        <p className="text-xl text-blue-800">{draft.seoTitle}</p><p>{draft.description}</p>
      </div>
      {!ready && <p>Complete every field, use a lowercase hyphenated slug and link to existing public pages.</p>}
      <button disabled={!ready} type="button" onClick={download} className="rounded-full bg-mosai-blue text-white px-5 py-3 disabled:opacity-40">Export article JSON</button>
    </details>
  )
}