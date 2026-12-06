import type { Contact, CreateContactInput, Crm } from '../../domain/crm'
import { t } from '../../lib/locale'

export type CreateContactSnapshot = {
  name: string
  phone: string
  company: string
  busy: boolean
  error: string | null
}

export type CreateContactModel = {
  getSnapshot(): CreateContactSnapshot
  subscribe(listener: () => void): () => void
  setName(value: string): void
  setPhone(value: string): void
  setCompany(value: string): void
  submit(): Promise<Contact>
}

function initialSnapshot(): CreateContactSnapshot {
  return {
    name: '',
    phone: '',
    company: '',
    busy: false,
    error: null,
  }
}

/** Deep module for Add Contact drafts + submit; navigation stays in the page. */
export function createCreateContactModel(crm: Crm): CreateContactModel {
  let snapshot = initialSnapshot()
  const listeners = new Set<() => void>()

  function emit() {
    for (const listener of listeners) listener()
  }

  function patch(partial: Partial<CreateContactSnapshot>) {
    snapshot = { ...snapshot, ...partial }
    emit()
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

    setName(value) {
      patch({ name: value })
    },

    setPhone(value) {
      patch({ phone: value })
    },

    setCompany(value) {
      patch({ company: value })
    },

    async submit() {
      patch({ busy: true, error: null })
      try {
        const input: CreateContactInput = {
          name: snapshot.name.trim(),
          phone: snapshot.phone.trim(),
          company: snapshot.company.trim() || undefined,
        }
        const contact = await crm.createContact(input)
        patch({ busy: false, error: null })
        return contact
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : t('createContact.errors.saveFailed')
        patch({ busy: false, error: message })
        throw err instanceof Error ? err : new Error(message)
      }
    },
  }
}
