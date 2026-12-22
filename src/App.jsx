import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { addVisit, alreadyActive, callNext, finishVisit, loadQueue, services, validCode } from './queueSlice'
import { setOffline, setSearch } from './uiSlice'
import './style.css'

const token = n => '#' + String(n).padStart(3, '0')

function Intake() {
  const dispatch = useDispatch()
  const { visits, loading } = useSelector(state => state.queue)
  const [errors, setErrors] = useState({})

  function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const code = form.elements.code.value.trim().toUpperCase()
    const service = form.elements.service.value
    const issues = {}
    if (!validCode(code)) issues.code = 'Use two letters, a hyphen and 3 to 6 digits.'
    else if (alreadyActive(visits, code)) issues.code = 'This visit is already in the queue.'
    if (!services.includes(service)) issues.service = 'Choose a service.'
    setErrors(issues)
    if (issues.code || issues.service) {
      form.elements[issues.code ? 'code' : 'service'].focus()
      return
    }
    dispatch(addVisit({ code, service }))
    form.reset()
    form.elements.code.focus()
  }

  return <section className="panel">
    <h2>New visit</h2>
    <form noValidate onSubmit={submit}>
      <div>
        <label htmlFor="code">Visit code</label>
        <input aria-label="Visit code" id="code" name="code" required autoComplete="off" placeholder="OP-101"
          aria-invalid={!!errors.code} aria-describedby="code-help"
          onInput={() => setErrors({ ...errors, code: '' })}/>
        <p id="code-help" className={errors.code ? 'error' : 'hint'}>
          {errors.code || 'Use an anonymous code only.'}
        </p>
      </div>
      <div>
        <label htmlFor="service">Service</label>
        <select aria-label="Service" id="service" name="service" required aria-invalid={!!errors.service}
          aria-describedby={errors.service ? 'service-error' : undefined}
          onChange={() => setErrors({ ...errors, service: '' })}>
          <option value="">Select service</option>
          {services.map(s => <option key={s}>{s}</option>)}
        </select>
        {errors.service && <p id="service-error" className="error">{errors.service}</p>}
      </div>
      <button aria-label="Add to queue" disabled={loading}>Add to queue</button>
    </form>
  </section>
}

function CurrentVisit({ serving, waiting }) {
  const dispatch = useDispatch()
  return <section className="panel now">
    <div aria-live="polite" aria-atomic="true">
      <h2>Now serving</h2>
      <strong>{serving ? token(serving.token) : '—'}</strong>
      <p>{serving ? serving.code + ' · ' + serving.service : 'No visit in progress'}</p>
    </div>
    <div className="actions">
      <button aria-label="Call next" disabled={!!serving || !waiting} onClick={() => dispatch(callNext())}>Call next</button>
      <button aria-label="Finish visit" disabled={!serving} onClick={() => dispatch(finishVisit())}>Finish visit</button>
    </div>
  </section>
}

function VisitList({ visits, loading }) {
  const dispatch = useDispatch()
  const search = useSelector(state => state.ui.search)
  const term = search.trim().toLowerCase()
  const matches = visits.filter(v =>
    [v.code, token(v.token), v.service].some(value => value.toLowerCase().includes(term))
  )
  const active = matches.filter(v => v.status !== 'Completed')
  const history = matches.filter(v => v.status === 'Completed').reverse()

  return <section className="panel list">
    <div className="table-head">
      <h2>Visit queue</h2>
      <input type="search" aria-label="Search queue" placeholder="Search code, token or service"
        value={search} onChange={event => dispatch(setSearch(event.target.value))}/>
    </div>
    <table aria-label="Clinic visits in service order">
      <thead><tr><th>Token</th><th>Visit code</th><th>Service</th><th>Status</th></tr></thead>
      <tbody>
        {[...active, ...history].map(v => <tr key={v.token}>
          <th scope="row">{token(v.token)}</th>
          <td>{v.code}</td><td>{v.service}</td><td>{v.status}</td>
        </tr>)}
      </tbody>
    </table>
    {loading ? <p role="status" className="empty">Loading queue…</p>
      : !matches.length && <p className="empty" role="status">No data found. {term ? 'Try another search.' : 'Add a visit to get started.'}</p>}
  </section>
}

export default function App() {
  const dispatch = useDispatch()
  const { visits, loading, readError } = useSelector(state => state.queue)
  const { offline, saveError } = useSelector(state => state.ui)
  const waiting = visits.filter(v => v.status === 'Waiting').length
  const completed = visits.filter(v => v.status === 'Completed').length
  const serving = visits.find(v => v.status === 'Serving')

  useEffect(() => {
    dispatch(loadQueue())
    const update = () => dispatch(setOffline(!navigator.onLine))
    update()
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [dispatch])

  return <>
    <header><div className="wrap top">
      <strong><span aria-hidden="true" className="cross">+</span>Clinic Queue System</strong>
      <span role="status">{offline ? 'Offline' : 'Online'}</span>
    </div></header>
    <main className="wrap">
      <div className="top heading">
        <h1>Reception desk</h1>
        <p role="status">{waiting} waiting · {completed} completed</p>
      </div>
      {readError && <p className="warning" role="alert">Could not read the saved queue. Changes will last only in this tab.</p>}
      {saveError && <p className="warning" role="alert">Could not save changes. Keep this tab open to retain your work.</p>}
      <div className="layout">
        <Intake/>
        <div className="workspace">
          <CurrentVisit serving={serving} waiting={waiting}/>
          <VisitList visits={visits} loading={loading}/>
        </div>
      </div>
      <p className="footnote">Queue data stays in this browser on this device.</p>
    </main>
  </>
}
