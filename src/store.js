import { configureStore, isAnyOf } from '@reduxjs/toolkit'
import queue, { addVisit, callNext, finishVisit, queueKey } from './queueSlice'
import ui, { setSaveError } from './uiSlice'

const primaryAction = isAnyOf(addVisit, callNext, finishVisit)

// Persist and count successful queue changes only. Search stays in memory.
const saveChanges = store => next => action => {
  const previous = store.getState().queue.visits
  const result = next(action)
  const { visits, readError } = store.getState().queue
  if (primaryAction(action) && visits !== previous) {
    console.log('[Analytics] User interacted with Redux Architecture')
    // Preserve the original data if it couldn't be read.
    if (!readError) {
      try {
        localStorage.setItem(queueKey, JSON.stringify(visits))
        store.dispatch(setSaveError(false))
      } catch {
        store.dispatch(setSaveError(true))
      }
    }
  }
  return result
}

export function makeStore() {
  return configureStore({
    reducer: { queue, ui },
    middleware: getDefault => getDefault().concat(saveChanges)
  })
}
