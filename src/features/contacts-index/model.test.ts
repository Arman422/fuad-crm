import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createCrm, createMemoryStore } from '../../domain/crm'
import { createContactsIndexModel } from './model'

async function seeded() {
  const crm = createCrm(createMemoryStore())
  const sara = await crm.createContact({
    name: 'Sara N.',
    phone: '+98 912 000 1111',
    company: 'Tehran Materials',
  })
  const reza = await crm.createContact({
    name: 'Reza K.',
    phone: '+98 912 222 3333',
    company: 'Pars Steel',
  })
  const next = await crm.setNextAction(sara.id, {
    what: 'Send samples',
    when: new Date('2026-03-10T00:00:00.000Z'),
  })
  return { crm, sara, reza, next }
}

describe('createContactsIndexModel', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('starts idle with an empty snapshot', () => {
    const crm = createCrm(createMemoryStore())
    const model = createContactsIndexModel(crm)

    expect(model.getSnapshot()).toEqual({
      status: 'idle',
      contacts: [],
      nextByContact: {},
      query: '',
      error: null,
    })
  })

  it('loads contacts and maps open Next actions by contact id', async () => {
    const { crm, sara, reza, next } = await seeded()
    const model = createContactsIndexModel(crm)

    const pending = model.load()
    expect(model.getSnapshot().status).toBe('loading')

    await pending

    const snap = model.getSnapshot()
    expect(snap.status).toBe('ready')
    expect(snap.error).toBeNull()
    expect(snap.contacts).toEqual([sara, reza])
    expect(snap.nextByContact).toEqual({ [sara.id]: next })
    expect(snap.nextByContact[reza.id]).toBeUndefined()
  })

  it('setQuery updates query immediately and reloads after 300ms debounce', async () => {
    const { crm, sara, reza } = await seeded()
    const model = createContactsIndexModel(crm)
    await model.load()

    model.setQuery('sara')
    expect(model.getSnapshot().query).toBe('sara')
    expect(model.getSnapshot().contacts).toEqual([sara, reza])

    await vi.advanceTimersByTimeAsync(299)
    expect(model.getSnapshot().contacts).toEqual([sara, reza])

    await vi.advanceTimersByTimeAsync(1)
    await Promise.resolve()

    expect(model.getSnapshot().status).toBe('ready')
    expect(model.getSnapshot().contacts).toEqual([sara])
  })

  it('debounce collapses rapid setQuery calls into one load', async () => {
    const { crm, sara } = await seeded()
    const listSpy = vi.spyOn(crm, 'listContacts')
    const searchSpy = vi.spyOn(crm, 'searchContacts')
    const model = createContactsIndexModel(crm)
    await model.load()
    listSpy.mockClear()
    searchSpy.mockClear()

    model.setQuery('s')
    model.setQuery('sa')
    model.setQuery('sar')
    await vi.advanceTimersByTimeAsync(300)
    await Promise.resolve()

    expect(searchSpy).toHaveBeenCalledTimes(1)
    expect(searchSpy).toHaveBeenCalledWith('sar')
    expect(listSpy).not.toHaveBeenCalled()
    expect(model.getSnapshot().contacts).toEqual([sara])
  })

  it('invalidate reloads with the current query immediately', async () => {
    const { crm, sara } = await seeded()
    const model = createContactsIndexModel(crm)
    await model.load()

    model.setQuery('sara')
    await vi.advanceTimersByTimeAsync(300)
    await Promise.resolve()
    expect(model.getSnapshot().contacts).toEqual([sara])

    await crm.createContact({
      name: 'Sara Two',
      phone: '+98 900 000 0002',
    })

    await model.invalidate()

    expect(model.getSnapshot().contacts.map((c) => c.name)).toEqual([
      'Sara N.',
      'Sara Two',
    ])
  })

  it('reset clears snapshot back to idle defaults', async () => {
    const { crm } = await seeded()
    const model = createContactsIndexModel(crm)
    await model.load()
    model.setQuery('sara')
    await vi.advanceTimersByTimeAsync(300)
    await Promise.resolve()

    model.reset()

    expect(model.getSnapshot()).toEqual({
      status: 'idle',
      contacts: [],
      nextByContact: {},
      query: '',
      error: null,
    })
  })

  it('notifies subscribers on snapshot changes and supports unsubscribe', async () => {
    const { crm } = await seeded()
    const model = createContactsIndexModel(crm)
    const listener = vi.fn()
    const unsubscribe = model.subscribe(listener)

    await model.load()
    expect(listener).toHaveBeenCalled()

    const callsAfterLoad = listener.mock.calls.length
    unsubscribe()
    model.setQuery('x')
    expect(listener).toHaveBeenCalledTimes(callsAfterLoad)
  })

  it('records error status when load fails', async () => {
    const crm = createCrm(createMemoryStore())
    const broken = {
      ...crm,
      async listContacts() {
        throw new Error('boom')
      },
    }
    const model = createContactsIndexModel(broken)

    await model.load()

    expect(model.getSnapshot().status).toBe('error')
    expect(model.getSnapshot().error).toBe('boom')
  })
})
