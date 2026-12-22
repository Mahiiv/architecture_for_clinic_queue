import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'

export const services = ['General', 'Lab', 'Pharmacy', 'Follow-up']
export const queueKey = 'clinic.queue.v1'
export const validCode = code => typeof code === 'string' && /^[A-Z]{2}-[0-9]{3,6}$/.test(code)

export function alreadyActive(visits, code) {
  return visits.some(v => v.code === code && v.status !== 'Completed')
}

// Validate stored data just as carefully as form data.
export const loadQueue = createAsyncThunk('queue/load', async () => {
  const raw = localStorage.getItem(queueKey)
  if (!raw) return []
  const data = JSON.parse(raw)
  if (!Array.isArray(data)) throw new Error('Invalid queue')
  const active = new Set()
  let serving = false
  return data.map(({ token, code, service, status }, index) => {
    if (token !== index + 1 || !validCode(code) || !services.includes(service) ||
      !['Waiting', 'Serving', 'Completed'].includes(status)) throw new Error('Invalid visit')
    if (status === 'Serving' && serving) throw new Error('Multiple current visits')
    if (status === 'Serving') serving = true
    if (status !== 'Completed') {
      if (active.has(code)) throw new Error('Duplicate visit')
      active.add(code)
    }
    return { token, code, service, status }
  })
})

const queueSlice = createSlice({
  name: 'queue',
  initialState: { visits: [], loading: true, readError: false },
  reducers: {
    addVisit(state, { payload }) {
      const { code, service } = payload
      if (!validCode(code) || !services.includes(service) || alreadyActive(state.visits, code)) return
      state.visits.push({ token: state.visits.length + 1, code, service, status: 'Waiting' })
    },
    callNext(state) {
      if (state.visits.some(v => v.status === 'Serving')) return
      const next = state.visits.find(v => v.status === 'Waiting')
      if (next) next.status = 'Serving'
    },
    finishVisit(state) {
      const current = state.visits.find(v => v.status === 'Serving')
      if (current) current.status = 'Completed'
    }
  },
  extraReducers: builder => {
    builder.addCase(loadQueue.fulfilled, (state, action) => {
      state.visits = action.payload
      state.loading = false
    })
    builder.addCase(loadQueue.rejected, state => {
      state.loading = false
      state.readError = true
    })
  }
})

export const { addVisit, callNext, finishVisit } = queueSlice.actions
export default queueSlice.reducer
