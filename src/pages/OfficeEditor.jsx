import { useEffect, useRef, useState } from 'react'
import { Archive, ArrowLeft, ArrowUpRight, Eye, Plus, Trash2 } from 'lucide-react'
import { lastDay, publicationState, schoolDay } from '../lib/publication'
import { photos } from '../lib/articles'

function Blocks({ story, rows, onChange }) {
  const label = story ? 'section' : 'criterion'
  const replace = (i, heading, body) => onChange(rows.map((row, j) => i !== j ? row :
    story ? [heading, body] : { title: heading, text: body }))
  return <div className="office-blocks">
    {rows.map((row, index) => {
      const [title, text] = story ? row : [row.title, row.text]
      return <div key={index}>
        <label>{story ? 'Section heading' : 'Eligibility criterion'} {index + 1}{story && <small>Optional</small>}
          <input value={title} required={!story} maxLength={story ? 120 : 100}
            onChange={e => replace(index, e.target.value, text)} />
        </label>
        <label>{story ? 'Story text' : 'Who qualifies'} {index + 1}
          <textarea value={text} required maxLength={story ? 4000 : 800} rows={story ? 6 : 3}
            onChange={e => replace(index, title, e.target.value)} />
        </label>
        {rows.length > 1 && <button className="office-text office-danger" type="button"
          onClick={() => onChange(rows.filter((_, i) => i !== index))}>Remove {label}</button>}
      </div>
    })}
    {rows.length < (story ? 15 : 12) && <button type="button" className="office-text"
      onClick={() => onChange([...rows, story ? ['', ''] : { title: '', text: '' }])}>
      <Plus size={17} /> Add {label}
    </button>}
  </div>
}

function Preview({ kind, fields: f, file }) {
  const photo = useRef(null)
  useEffect(() => {
    if (kind !== 'articles' || (!file && !f.cover)) return
    const controller = new AbortController()
    let url
    async function loadPhoto() {
      let blob = file
      if (!blob) {
        const response = await fetch(f.cover.replace('/api/files/', '/api/admin/preview/'), {
          headers: { 'X-Mosai-Office': '1' }, cache: 'no-store', signal: controller.signal,
        })
        if (!response.ok) return
        blob = await response.blob()
      }
      if (controller.signal.aborted) return
      url = URL.createObjectURL(blob)
      photo.current.src = url
    }
    loadPhoto().catch(() => { /* Keep the preview text available while offline. */ })
    return () => {
      controller.abort()
      if (url) URL.revokeObjectURL(url)
    }
  }, [file, kind, f.cover])
  return <section className="office-preview">
    {kind === 'articles' && <img ref={photo} src={file || f.cover ? undefined : photos[f.image || 'front'].img} alt="" />}
    <small>{[f.category, f.type, f.author].filter(Boolean).join(' · ')}</small>
    <h2>{f.title || 'Untitled'}</h2>
    {f.start && <p>{[f.start, f.end].filter(Boolean).join(' to ')} {f.time} {f.location} {f.provisional && ' · Provisional'}</p>}
    {f.holidayStart && <p>Holiday · {f.holidayStart} to {f.holidayEnd}</p>}
    <p>{f.body || f.details || f.description}</p>
    {f.eligibility?.map((row, i) => <div key={i}><h3>{row.title}</h3><p>{row.text}</p></div>)}
    {f.sections?.map(([title, text], i) => <div key={i}><h3>{title}</h3><p>{text}</p></div>)}
    {f.link && <p>{f.link}</p>}
    {kind === 'scholarships' && f.expires && <p>Apply by {f.expires}</p>}
  </section>
}

export default function OfficeEditor({ item, category, submit, busy, close, onDirty }) {
  const { kind, id, revision } = item
  const { single, url } = category
  const document = kind === 'documents'
  const story = kind === 'articles'
  const term = kind === 'terms'
  const archived = publicationState(item) === 'Archived'
  const [fields, setFields] = useState(() => ({
    ...(story && { sections: [['', '']], image: 'front' }),
    ...(kind === 'scholarships' && { eligibility: [{ title: '', text: '' }] }),
    ...item.fields,
  }))
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(false)
  const [removing, setRemoving] = useState(false)
  const scheduled = fields.publishOn > schoolDay()
  const until = lastDay(kind, fields)
  const change = (key, value) => {
    setFields(old => ({ ...old, [key]: value }))
    onDirty()
  }

  function field(key, label, max, options = {}) {
    const { rows, required, ...props } = options
    const Control = rows ? 'textarea' : 'input'
    return (
      <label>{label}{!required && <small>Optional</small>}
        <Control required={required} value={fields[key] ?? ''} maxLength={max} rows={rows}
          onChange={e => change(key, e.target.value)} {...props} />
      </label>
    )
  }
  const date = (key, label, required, min) => field(key, label, 10, { type: 'date', required, min })
  const check = (key, label) => <label className="office-check">
    <input type="checkbox" checked={!!fields[key]} onChange={e => change(key, e.target.checked)} /> {label}
  </label>
  function save(e) {
    e.preventDefault()
    const published = e.nativeEvent.submitter?.value !== 'draft'
    const payload = { kind, id, revision, fields, published }
    let data = payload
    if (file) {
      data = new FormData()
      data.set('payload', JSON.stringify(payload))
      data.set('file', file)
    }
    submit('save', data, !published ? 'Saved as a draft. Hidden from families.' : scheduled ? 'Scheduled for ' + fields.publishOn + '.' : 'Published on the website.')
  }
  function archive() {
    submit('save', { ...item, archived: true, published: false }, 'Moved to the archive.')
  }
  function restore() {
    submit('save', { ...item, archived: false, published: document }, document ? 'Document restored to the website.' : 'Restored as a draft. Review the dates before publishing.')
  }

  return <>
    <button type="button" className="office-back mb-3" onClick={close}><ArrowLeft size={17} /> Back to list</button>
    <h1>{archived ? 'Archived' : id ? 'Edit' : 'New'} {single}</h1>
    <form className="office-editor office-panel" onSubmit={save}>
      <fieldset disabled={busy}>
        {archived ? <Preview kind={kind} fields={fields} /> : <>
          {field('title', document ? 'Document name' : kind === 'homepage' ? 'Headline' : 'Title', 120, { required: true })}
          {(document || story) && <label>{document ? id ? 'Replace document' : 'Document' : 'Upload cover photo'}
            <small>{document ? 'PDF or DOCX' : 'JPG, PNG or WebP'} · Up to 5 MB{(id || story) && ' · Optional'}</small>
            <input type="file" required={document && !id} accept={document ? '.pdf,.docx' : '.jpg,.jpeg,.webp,.png'}
              onChange={e => {
                const selected = e.target.files[0]
                e.target.setCustomValidity(selected?.size > 5242880 ? 'Choose a file up to 5 MB.' : '')
                setFile(selected)
                onDirty()
              }} />
          </label>}
          {kind === 'announcements' && <>
            {field('body', 'Notice', 2000, { required: true, rows: 5 })}
            <div className="office-pair">
              {field('category', 'Category', 45, { placeholder: 'General' })}
              {field('link', 'Read more link', 500, { placeholder: '/calendar or https://…' })}
            </div>
            {field('ticker', 'Short headline for the news strip', 120, { placeholder: 'Uses the title if left blank' })}
            {check('pinned', 'Pin to the top of the news list')}
          </>}
          {(kind === 'events' || term) && <>
            <div className="office-pair">
              {date('start', term ? 'Opening day' : 'Start date', true)}
              {date('end', term ? 'Closing day' : 'End date', term, fields.start)}
            </div>
            {term ? <>
              <div className="office-pair">
                {date('holidayStart', 'Holiday starts', !!fields.holidayEnd, fields.end)}
                {date('holidayEnd', 'Holiday ends', !!fields.holidayStart, fields.holidayStart)}
              </div>
              {check('provisional', 'Dates are provisional')}
            </> : <>
              <div className="office-pair">
                {field('time', 'Time in Uganda', 5, { type: 'time' })}
                {field('type', 'Event type', 45, { placeholder: 'Event' })}
              </div>
              {field('location', 'Location', 140)}
              {field('details', 'Event details', 1200, { rows: 4 })}
            </>}
          </>}
          {kind === 'scholarships' && <>
            {field('body', 'About the scholarship', 1800, { required: true, rows: 4 })}
            <Blocks rows={fields.eligibility} onChange={rows => change('eligibility', rows)} />
          </>}
          {story && <>
            {!file && !fields.cover && <label>School cover photo
              <select value={fields.image} onChange={e => change('image', e.target.value)}>
                {Object.entries(photos).map(([key, photo]) => <option key={key} value={key}>{photo.alt}</option>)}
              </select>
            </label>}
            <div className="office-pair">
              {field('author', 'Author', 75, { placeholder: 'MOSAI Schools' })}
              {field('category', 'Category', 45, { placeholder: 'School news' })}
            </div>
            {field('description', 'Summary', 420, { required: true, rows: 3 })}
            <Blocks story rows={fields.sections} onChange={rows => change('sections', rows)} />
          </>}
          {!document && <>
            <label>Campus
              <select value={fields.campus} onChange={e => change('campus', e.target.value)}>
                <option value="both">Both campuses</option><option value="nalugala">Nalugala</option><option value="bunono">Bunono</option>
              </select>
            </label>
            <div className="office-pair">
              {date('publishOn', 'Publish on')}
              {date('expires', kind === 'scholarships' ? 'Application deadline' : 'Last visible day', false, fields.publishOn)}
            </div>
            <p className="office-muted">Leave the start blank to publish now. {until ? 'Visible through ' + until + ' in Uganda, then archived automatically.' :
              term || kind === 'events' ? 'Automatically archived after the final day in Uganda.' : 'Leave the last day blank to keep it online.'}</p>
            <button type="button" aria-expanded={preview} className="office-text" onClick={() => setPreview(!preview)}>
              <Eye size={18} /> {preview ? 'Hide preview' : 'Preview'}
            </button>
            {preview && <Preview fields={fields} kind={kind} file={file} />}
          </>}
          <p className="office-muted">Visible to families on <a target="_blank" rel="noreferrer" href={url}>{category.label} <ArrowUpRight className="inline" size={15} /></a>. Keep private learner details out of public updates.</p>
        </>}
        <div className="office-editor__actions">
          {archived ? <>
            <button type="button" className="office-btn office-btn--main" onClick={restore}>{document ? 'Restore document' : 'Restore as draft'}</button>
            <button type="button" className="office-text office-danger" onClick={() => setRemoving(true)}><Trash2 size={16} /> Delete</button>
          </> : <>
            <button className="office-btn office-btn--main" value="publish" type="submit">
              {document ? id ? 'Save changes' : 'Upload document' : scheduled ? 'Schedule' : item.published ? 'Publish changes' : 'Publish'}
            </button>
            {!document && <button className="office-btn" value="draft" type="submit">{item.published ? 'Unpublish to draft' : 'Save draft'}</button>}
            {id && <button type="button" className="office-text" onClick={archive}><Archive size={16} /> Archive</button>}
          </>}
        </div>
        {removing && <div role="alert" className="office-error">
          <p>Delete this {single} permanently? This cannot be undone.</p>
          <button type="button" className="office-btn mt-3 mr-2" onClick={() => setRemoving(false)}>Cancel</button>
          <button type="button" className="office-btn office-danger mt-3" onClick={() => submit('remove', { id, revision }, 'Update deleted.')}>Delete permanently</button>
        </div>}
      </fieldset>
    </form>
  </>
}
