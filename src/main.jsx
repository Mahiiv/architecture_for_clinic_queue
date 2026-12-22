import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import App from './App'
import { makeStore } from './store'

const store = makeStore()
createRoot(document.getElementById('root')).render(
  <Provider store={store}><App /></Provider>
)

if (import.meta.env.PROD && 'serviceWorker' in navigator && navigator.onLine) {
  const status = document.getElementById('worker-status')
  status.hidden = false
  status.textContent = 'Preparing offline access…'
  navigator.serviceWorker.register('/sw.js')
    .then(async registration => {
      if (!registration.active) {
        const worker = registration.installing || registration.waiting
        worker?.addEventListener('statechange', () => {
          if (worker.state === 'redundant') status.textContent = 'Offline access unavailable.'
        })
        await navigator.serviceWorker.ready
      }
      status.hidden = true
    })
    .catch(() => { status.textContent = 'Offline access unavailable.' })
}
