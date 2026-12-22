import { createSlice } from '@reduxjs/toolkit'

const uiSlice = createSlice({
  name: 'ui',
  initialState: { search: '', offline: false, saveError: false },
  reducers: {
    setSearch(state, action) {
      state.search = action.payload.replace(/[^a-zA-Z0-9 #-]/g, '').slice(0, 40)
    },
    setOffline(state, action) { state.offline = action.payload },
    setSaveError(state, action) { state.saveError = action.payload }
  }
})

export const { setSearch, setOffline, setSaveError } = uiSlice.actions
export default uiSlice.reducer
