import { describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { makeStore } from '../src/store'
import App from '../src/App'

const ping = '[Analytics] User interacted with Redux Architecture'
const code = () => screen.getByRole('textbox', { name: /visit code/i })
const service = () => screen.getByRole('combobox', { name: /service/i })
const search = () => screen.getByRole('searchbox', { name: /search/i })
const button = name => screen.getByRole('button', { name })
const add = () => button(/add to queue/i)
const call = () => button(/call next/i)
const finish = () => button(/finish visit/i)

function mount() {
  const store = makeStore()
  const view = render(<Provider store={store}><App /></Provider>)
  return { ...view, store, user: userEvent.setup() }
}

async function openDesk() {
  const desk = mount()
  await waitFor(() => expect(add()).toBeEnabled())
  return desk
}

async function register(user, visit, department = 'General') {
  await user.clear(code())
  await user.type(code(), visit)
  await user.selectOptions(service(), department)
  await user.click(add())
}

describe('Clinic reception', () => {
  it('announces loading until local queue restoration finishes', async () => {
    mount()
    expect(screen.getByText(/loading queue/i)).toHaveAttribute('role', 'status')
    await waitFor(() => expect(add()).toBeEnabled())
    expect(screen.queryByText(/loading queue/i)).not.toBeInTheDocument()
  })

  it('shows an empty state and prevents calling or finishing when empty', async () => {
    await openDesk()
    expect(screen.getByText(/no data found/i)).toBeVisible()
    expect(call()).toBeDisabled()
    expect(finish()).toBeDisabled()
  })

  it('supports keyboard-only intake and a labelled queue search', async () => {
    const { user } = await openDesk()
    await user.tab()
    expect(code()).toHaveFocus()
    await user.keyboard('OP-101')
    await user.tab()
    expect(service()).toHaveFocus()
    await user.selectOptions(service(), 'General')
    await user.tab()
    expect(add()).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(screen.getByText('OP-101')).toBeVisible()
    expect(search()).toHaveAccessibleName()
  })

  it('marks missing and malformed fields invalid and blocks submission', async () => {
    const { user, store } = await openDesk()
    await user.click(add())
    for (const field of [code(), service()]) {
      expect(field).toHaveAttribute('aria-invalid', 'true')
      expect(field).toHaveAccessibleDescription()
    }
    await register(user, 'wrong code')
    expect(code()).toHaveAttribute('aria-invalid', 'true')
    expect(store.getState().queue.visits).toHaveLength(0)
  })

  it('issues unique tokens and serves one visit at a time in FIFO order', async () => {
    const { user, store } = await openDesk()
    await register(user, 'OP-102')
    await register(user, 'OP-101', 'Lab')
    const visits = () => store.getState().queue.visits
    expect(visits()).toMatchObject([
      { token: 1, code: 'OP-102', service: 'General', status: 'Waiting' },
      { token: 2, code: 'OP-101', service: 'Lab', status: 'Waiting' }
    ])
    await user.click(call())
    expect(visits()[0].status).toBe('Serving')
    expect(call()).toBeDisabled()
    await user.click(finish())
    expect(visits()[0].status).toBe('Completed')
    await user.click(call())
    expect(visits()[1].status).toBe('Serving')
  })

  it('rejects duplicate active codes even with different casing', async () => {
    const { user, store } = await openDesk()
    await register(user, 'OP-103')
    await register(user, 'op-103')
    expect(code()).toHaveAttribute('aria-invalid', 'true')
    expect(store.getState().queue.visits).toHaveLength(1)
  })

  it('filters by code without losing queue data and explains no matches', async () => {
    const { user } = await openDesk()
    await register(user, 'OP-104')
    await user.type(search(), 'ZZ-100')
    expect(screen.getByText(/no data found/i)).toBeVisible()
    expect(screen.queryByText('OP-104')).not.toBeInTheDocument()
    await user.clear(search())
    await user.type(search(), 'op-10')
    expect(screen.getByText('OP-104')).toBeVisible()
  })

  it('keeps injected markup out of Redux and saved records', async () => {
    const { user, store } = await openDesk()
    const payload = '<img src=x onerror=alert(1)>'
    const states = []
    const unsubscribe = store.subscribe(() => states.push(JSON.stringify(store.getState())))
    await register(user, payload)
    await user.type(search(), payload)
    unsubscribe()
    expect(states.join('')).not.toMatch(/<img|onerror=/i)
    expect(JSON.stringify(localStorage)).not.toMatch(/<img|onerror=/i)
    expect(store.getState().queue.visits).toHaveLength(0)
    expect(document.querySelector('img')).toBeNull()
  })

  it('logs exactly one anonymous analytics ping for each successful primary action', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    const { user } = await openDesk()
    await user.click(add())
    expect(log).not.toHaveBeenCalledWith(ping)
    await register(user, 'OP-105')
    await user.click(call())
    await user.click(finish())
    expect(log.mock.calls.filter(args => args[0] === ping)).toEqual([[ping], [ping], [ping]])
  })

  it('retains visits and token order across an offline reload', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
    const first = await openDesk()
    expect(screen.getByText(/offline/i)).toBeVisible()
    await register(first.user, 'OP-106')
    first.unmount()
    const second = await openDesk()
    expect(screen.getByText('OP-106')).toBeVisible()
    await register(second.user, 'OP-107')
    expect(second.store.getState().queue.visits.map(v => v.token)).toEqual([1, 2])
  })

  it('warns without crashing when the browser cannot save changes', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage unavailable')
    })
    const { user } = await openDesk()
    await register(user, 'OP-108')
    expect(screen.getByText('OP-108')).toBeVisible()
    expect(screen.getByText(/could not save/i)).toBeVisible()
  })
})
