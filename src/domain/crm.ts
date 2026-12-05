export type Contact = {
  id: string
  name: string
  phone: string
  company: string
}

export type CreateContactInput = {
  name: string
  phone: string
  company?: string
}

export type ContactStore = {
  insert(contact: Contact): Promise<Contact>
  list(): Promise<Contact[]>
}

export type Crm = {
  createContact(input: CreateContactInput): Promise<Contact>
  listContacts(): Promise<Contact[]>
  searchContacts(query: string): Promise<Contact[]>
}

export function createMemoryStore(): ContactStore {
  const contacts: Contact[] = []
  return {
    async insert(contact) {
      contacts.push(contact)
      return contact
    },
    async list() {
      return [...contacts]
    },
  }
}

export function createCrm(
  store: ContactStore,
  options: { id?: () => string } = {},
): Crm {
  const nextId = options.id ?? (() => crypto.randomUUID())

  return {
    async createContact(input) {
      const contact: Contact = {
        id: nextId(),
        name: input.name,
        phone: input.phone,
        company: input.company ?? '',
      }
      return store.insert(contact)
    },

    async listContacts() {
      return store.list()
    },

    async searchContacts(query) {
      const q = query.trim().toLowerCase()
      const all = await store.list()
      if (!q) return all
      return all.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q) ||
          c.company.toLowerCase().includes(q),
      )
    },
  }
}
