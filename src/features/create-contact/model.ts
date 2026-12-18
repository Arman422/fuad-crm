import type { Company, Contact, CreateContactInput, Crm } from '../../domain/crm'
import { t } from '../../lib/locale'

export type CreateContactSnapshot = {
  name: string
  phone: string
  companyId: string | null
  companyName: string
  companies: Company[]
  newCompanyName: string
  creatingCompany: boolean
  busy: boolean
  error: string | null
}

export type CreateContactModel = {
  getSnapshot(): CreateContactSnapshot
  subscribe(listener: () => void): () => void
  loadCompanies(): Promise<void>
  setName(value: string): void
  setPhone(value: string): void
  selectCompany(companyId: string | null): void
  setNewCompanyName(value: string): void
  beginCreateCompany(): void
  cancelCreateCompany(): void
  createAndLinkCompany(): Promise<void>
  unlinkCompany(): void
  submit(): Promise<Contact>
}

function initialSnapshot(): CreateContactSnapshot {
  return {
    name: '',
    phone: '',
    companyId: null,
    companyName: '',
    companies: [],
    newCompanyName: '',
    creatingCompany: false,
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

  function companyNameFor(companyId: string | null): string {
    if (!companyId) return ''
    return snapshot.companies.find((c) => c.id === companyId)?.name ?? ''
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

    async loadCompanies() {
      const companies = await crm.listCompanies()
      const companyName = snapshot.companyId
        ? (companies.find((c) => c.id === snapshot.companyId)?.name ??
          snapshot.companyName)
        : snapshot.companyName
      patch({ companies, companyName })
    },

    setName(value) {
      patch({ name: value })
    },

    setPhone(value) {
      patch({ phone: value })
    },

    selectCompany(companyId) {
      patch({
        companyId,
        companyName: companyNameFor(companyId),
        creatingCompany: false,
        newCompanyName: '',
      })
    },

    setNewCompanyName(value) {
      patch({ newCompanyName: value })
    },

    beginCreateCompany() {
      patch({ creatingCompany: true, newCompanyName: '', error: null })
    },

    cancelCreateCompany() {
      patch({ creatingCompany: false, newCompanyName: '' })
    },

    async createAndLinkCompany() {
      const name = snapshot.newCompanyName.trim()
      if (!name) return
      patch({ busy: true, error: null })
      try {
        const company = await crm.createCompany({ name })
        const companies = [...snapshot.companies, company]
        patch({
          companies,
          companyId: company.id,
          companyName: company.name,
          creatingCompany: false,
          newCompanyName: '',
          busy: false,
          error: null,
        })
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : t('createContact.errors.createCompanyFailed')
        patch({ busy: false, error: message })
        throw err instanceof Error ? err : new Error(message)
      }
    },

    unlinkCompany() {
      patch({ companyId: null, companyName: '', creatingCompany: false })
    },

    async submit() {
      patch({ busy: true, error: null })
      try {
        const input: CreateContactInput = {
          name: snapshot.name.trim(),
          phone: snapshot.phone.trim(),
          companyId: snapshot.companyId,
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
