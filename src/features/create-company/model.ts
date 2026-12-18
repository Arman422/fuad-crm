import type { Company, CreateCompanyInput, Crm } from '../../domain/crm'
import { t } from '../../lib/locale'

export type CreateCompanySnapshot = {
  name: string
  taxId: string
  address: string
  notes: string
  busy: boolean
  error: string | null
}

export type CreateCompanyModel = {
  getSnapshot(): CreateCompanySnapshot
  subscribe(listener: () => void): () => void
  setName(value: string): void
  setTaxId(value: string): void
  setAddress(value: string): void
  setNotes(value: string): void
  submit(): Promise<Company>
}

function initialSnapshot(): CreateCompanySnapshot {
  return {
    name: '',
    taxId: '',
    address: '',
    notes: '',
    busy: false,
    error: null,
  }
}

/** Deep module for Add Company drafts + submit; navigation stays in the page. */
export function createCreateCompanyModel(crm: Crm): CreateCompanyModel {
  let snapshot = initialSnapshot()
  const listeners = new Set<() => void>()

  function emit() {
    for (const listener of listeners) listener()
  }

  function patch(partial: Partial<CreateCompanySnapshot>) {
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

    setTaxId(value) {
      patch({ taxId: value })
    },

    setAddress(value) {
      patch({ address: value })
    },

    setNotes(value) {
      patch({ notes: value })
    },

    async submit() {
      patch({ busy: true, error: null })
      try {
        const input: CreateCompanyInput = {
          name: snapshot.name.trim(),
          taxId: snapshot.taxId.trim() || undefined,
          address: snapshot.address.trim() || undefined,
          notes: snapshot.notes.trim() || undefined,
        }
        const company = await crm.createCompany(input)
        patch({ busy: false, error: null })
        return company
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : t('createCompany.errors.saveFailed')
        patch({ busy: false, error: message })
        throw err instanceof Error ? err : new Error(message)
      }
    },
  }
}
