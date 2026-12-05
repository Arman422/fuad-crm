import type { Contact, Crm, NextAction } from '../../domain/crm'

export type ContactsIndexStatus = 'idle' | 'loading' | 'ready' | 'error'

export type ContactsIndexSnapshot = {
  status: ContactsIndexStatus
  contacts: Contact[]
  nextByContact: Record<string, NextAction>
  query: string
  error: string | null
}

export type ContactsIndexModel = {
  getSnapshot(): ContactsIndexSnapshot
  subscribe(listener: () => void): () => void
  load(): Promise<void>
  setQuery(value: string): void
  invalidate(): Promise<void>
  reset(): void
}

const SEARCH_DEBOUNCE_MS = 300

function initialSnapshot(): ContactsIndexSnapshot {
  return {
    status: 'idle',
    contacts: [],
    nextByContact: {},
    query: '',
    error: null,
  }
}

function indexOpenNextActions(openNext: NextAction[]): Record<string, NextAction> {
  const byContact: Record<string, NextAction> = {}
  for (const next of openNext) {
    byContact[next.contactId] = next
  }
  return byContact
}

export function createContactsIndexModel(crm: Crm): ContactsIndexModel {
  let snapshot = initialSnapshot()
  const listeners = new Set<() => void>()
  let loadGeneration = 0
  let debounceTimer: ReturnType<typeof setTimeout> | null = null

  function emit() {
    for (const listener of listeners) listener()
  }

  function patch(partial: Partial<ContactsIndexSnapshot>) {
    snapshot = { ...snapshot, ...partial }
    emit()
  }

  function clearDebounce() {
    if (debounceTimer !== null) {
      clearTimeout(debounceTimer)
      debounceTimer = null
    }
  }

  async function runLoad(): Promise<void> {
    const generation = ++loadGeneration
    patch({ status: 'loading', error: null })
    try {
      const query = snapshot.query
      const [rows, openNext] = await Promise.all([
        query.trim() ? crm.searchContacts(query) : crm.listContacts(),
        crm.listOpenNextActions(),
      ])
      if (generation !== loadGeneration) return
      patch({
        status: 'ready',
        contacts: rows,
        nextByContact: indexOpenNextActions(openNext),
        error: null,
      })
    } catch (err) {
      if (generation !== loadGeneration) return
      patch({
        status: 'error',
        error: err instanceof Error ? err.message : 'Could not load contacts',
      })
    }
  }

  return {
    getSnapshot() {
      return snapshot
    },

    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },

    load() {
      clearDebounce()
      return runLoad()
    },

    setQuery(value) {
      patch({ query: value })
      clearDebounce()
      debounceTimer = setTimeout(() => {
        debounceTimer = null
        void runLoad()
      }, SEARCH_DEBOUNCE_MS)
    },

    invalidate() {
      clearDebounce()
      return runLoad()
    },

    reset() {
      clearDebounce()
      loadGeneration += 1
      snapshot = initialSnapshot()
      emit()
    },
  }
}
