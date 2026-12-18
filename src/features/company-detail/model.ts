import type { Company, Contact, Crm } from '../../domain/crm'
import { t } from '../../lib/locale'

export type CompanyDetailStatus = 'idle' | 'loading' | 'ready' | 'missing' | 'error'

export type CompanyDetailSnapshot = {
  status: CompanyDetailStatus
  loadError: string | null
  company: Company | null
  linkedContacts: Contact[]
  name: string
  taxId: string
  address: string
  notes: string
  saveError: string | null
  busy: boolean
}

export type CompanyDetailModel = {
  getSnapshot(): CompanyDetailSnapshot
  subscribe(listener: () => void): () => void
  load(): Promise<void>
  setName(value: string): void
  setTaxId(value: string): void
  setAddress(value: string): void
  setNotes(value: string): void
  saveCompany(): Promise<void>
}

function initialSnapshot(): CompanyDetailSnapshot {
  return {
    status: 'idle',
    loadError: null,
    company: null,
    linkedContacts: [],
    name: '',
    taxId: '',
    address: '',
    notes: '',
    saveError: null,
    busy: false,
  }
}

export function createCompanyDetailModel(
  crm: Crm,
  companyId: string,
): CompanyDetailModel {
  let snapshot = initialSnapshot()
  const listeners = new Set<() => void>()

  function emit() {
    for (const listener of listeners) listener()
  }

  function patch(partial: Partial<CompanyDetailSnapshot>) {
    snapshot = { ...snapshot, ...partial }
    emit()
  }

  async function withBusy(run: () => Promise<void>): Promise<void> {
    patch({ busy: true })
    try {
      await run()
    } finally {
      patch({ busy: false })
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

    async load() {
      patch({ status: 'loading', loadError: null })
      try {
        const [row, linkedContacts] = await Promise.all([
          crm.getCompany(companyId),
          crm.listContactsForCompany(companyId),
        ])
        if (!row) {
          patch({
            status: 'missing',
            company: null,
            linkedContacts: [],
            loadError: t('companyDetail.errors.notFound'),
          })
          return
        }
        patch({
          status: 'ready',
          company: row,
          linkedContacts,
          name: row.name,
          taxId: row.taxId,
          address: row.address,
          notes: row.notes,
          loadError: null,
        })
      } catch (err) {
        patch({
          status: 'error',
          loadError:
            err instanceof Error
              ? err.message
              : t('companyDetail.errors.loadFailed'),
        })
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

    async saveCompany() {
      patch({ saveError: null })
      await withBusy(async () => {
        try {
          const updated = await crm.updateCompany(companyId, {
            name: snapshot.name.trim(),
            taxId: snapshot.taxId.trim() || undefined,
            address: snapshot.address.trim() || undefined,
            notes: snapshot.notes.trim() || undefined,
          })
          patch({
            company: updated,
            name: updated.name,
            taxId: updated.taxId,
            address: updated.address,
            notes: updated.notes,
            saveError: null,
          })
        } catch (err) {
          patch({
            saveError:
              err instanceof Error
                ? err.message
                : t('companyDetail.errors.saveFailed'),
          })
        }
      })
    },
  }
}
