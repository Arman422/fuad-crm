export type Contact = {
  id: string
  name: string
  phone: string
  /** Free-text company (legacy until cutover); not the link source of truth. */
  company: string
  /** Linked Company id, if any (at most one in V1 UI). */
  companyId: string | null
}

/** Organization tracked as its own record (see GLOSSARY.md). */
export type Company = {
  id: string
  name: string
  taxId: string
  address: string
  notes: string
}

export type Note = {
  id: string
  contactId: string
  body: string
}

export type Activity = {
  id: string
  contactId: string
  occurredAt: Date
  label: string
  note: string
}

/** Open “something to do” for a Contact: natural-language what + when. */
export type NextAction = {
  id: string
  contactId: string
  what: string
  when: Date
}

export type CreateContactInput = {
  name: string
  phone: string
  company?: string
  companyId?: string | null
}

export type UpdateContactInput = CreateContactInput

export type CreateCompanyInput = {
  name: string
  taxId?: string
  address?: string
  notes?: string
}

export type UpdateCompanyInput = CreateCompanyInput

export type LogActivityInput = {
  occurredAt: Date
  label?: string
  note?: string
}

export type SetNextActionInput = {
  what: string
  when: Date
}

export type UpdateNextActionInput = SetNextActionInput

/** Default Label when intentionally logging a call as an Activity. */
export const CALL_ACTIVITY_LABEL = 'call'

/**
 * Same fields as {@link LogActivityInput}.
 * Omit `label` to prefill {@link CALL_ACTIVITY_LABEL}; pass `""` to clear.
 */
export type LogCallActivityInput = LogActivityInput

export type ContactStore = {
  insert(contact: Contact): Promise<Contact>
  update(contact: Contact): Promise<Contact>
  list(): Promise<Contact[]>
  get(id: string): Promise<Contact | null>
  insertNote(note: Note): Promise<Note>
  getNote(id: string): Promise<Note | null>
  updateNote(note: Note): Promise<Note>
  deleteNote(id: string): Promise<void>
  listNotes(contactId: string): Promise<Note[]>
  insertActivity(activity: Activity): Promise<Activity>
  listActivities(contactId: string): Promise<Activity[]>
  insertNextAction(nextAction: NextAction): Promise<NextAction>
  updateNextAction(nextAction: NextAction): Promise<NextAction>
  deleteNextAction(id: string): Promise<void>
  listOpenNextActions(contactId?: string): Promise<NextAction[]>
  insertCompany(company: Company): Promise<Company>
  updateCompany(company: Company): Promise<Company>
  listCompanies(): Promise<Company[]>
  getCompany(id: string): Promise<Company | null>
  listContactsForCompany(companyId: string): Promise<Contact[]>
}

export type Crm = {
  createContact(input: CreateContactInput): Promise<Contact>
  updateContact(id: string, input: UpdateContactInput): Promise<Contact>
  getContact(id: string): Promise<Contact | null>
  listContacts(): Promise<Contact[]>
  searchContacts(query: string): Promise<Contact[]>
  createCompany(input: CreateCompanyInput): Promise<Company>
  updateCompany(id: string, input: UpdateCompanyInput): Promise<Company>
  getCompany(id: string): Promise<Company | null>
  listCompanies(): Promise<Company[]>
  searchCompanies(query: string): Promise<Company[]>
  linkContactToCompany(contactId: string, companyId: string): Promise<Contact>
  unlinkContactFromCompany(contactId: string): Promise<Contact>
  listContactsForCompany(companyId: string): Promise<Contact[]>
  addNote(contactId: string, body: string): Promise<Note>
  updateNote(noteId: string, body: string): Promise<Note>
  clearNote(noteId: string): Promise<void>
  listNotes(contactId: string): Promise<Note[]>
  logActivity(contactId: string, input: LogActivityInput): Promise<Activity>
  logCallActivity(contactId: string, input: LogCallActivityInput): Promise<Activity>
  listActivities(contactId: string): Promise<Activity[]>
  setNextAction(contactId: string, input: SetNextActionInput): Promise<NextAction>
  updateNextAction(contactId: string, input: UpdateNextActionInput): Promise<NextAction>
  clearNextAction(contactId: string): Promise<void>
  getOpenNextAction(contactId: string): Promise<NextAction | null>
  listOpenNextActions(): Promise<NextAction[]>
}

export function createMemoryStore(): ContactStore {
  const contacts: Contact[] = []
  const companies: Company[] = []
  const notes: Note[] = []
  const activities: Activity[] = []
  const nextActions: NextAction[] = []
  return {
    async insert(contact) {
      contacts.push(contact)
      return contact
    },
    async update(contact) {
      const index = contacts.findIndex((c) => c.id === contact.id)
      if (index === -1) throw new Error(`Contact not found: ${contact.id}`)
      contacts[index] = contact
      return contact
    },
    async list() {
      return [...contacts]
    },
    async get(id) {
      return contacts.find((c) => c.id === id) ?? null
    },
    async insertNote(note) {
      notes.push(note)
      return note
    },
    async getNote(id) {
      return notes.find((n) => n.id === id) ?? null
    },
    async updateNote(note) {
      const index = notes.findIndex((n) => n.id === note.id)
      if (index === -1) throw new Error(`Note not found: ${note.id}`)
      notes[index] = note
      return note
    },
    async deleteNote(id) {
      const index = notes.findIndex((n) => n.id === id)
      if (index === -1) throw new Error(`Note not found: ${id}`)
      notes.splice(index, 1)
    },
    async listNotes(contactId) {
      return notes.filter((n) => n.contactId === contactId)
    },
    async insertActivity(activity) {
      activities.push(activity)
      return activity
    },
    async listActivities(contactId) {
      return activities.filter((a) => a.contactId === contactId)
    },
    async insertNextAction(nextAction) {
      nextActions.push(nextAction)
      return nextAction
    },
    async updateNextAction(nextAction) {
      const index = nextActions.findIndex((n) => n.id === nextAction.id)
      if (index === -1) throw new Error(`Next action not found: ${nextAction.id}`)
      nextActions[index] = nextAction
      return nextAction
    },
    async deleteNextAction(id) {
      const index = nextActions.findIndex((n) => n.id === id)
      if (index === -1) throw new Error(`Next action not found: ${id}`)
      nextActions.splice(index, 1)
    },
    async listOpenNextActions(contactId) {
      if (contactId === undefined) return [...nextActions]
      return nextActions.filter((n) => n.contactId === contactId)
    },
    async insertCompany(company) {
      companies.push(company)
      return company
    },
    async updateCompany(company) {
      const index = companies.findIndex((c) => c.id === company.id)
      if (index === -1) throw new Error(`Company not found: ${company.id}`)
      companies[index] = company
      return company
    },
    async listCompanies() {
      return [...companies]
    },
    async getCompany(id) {
      return companies.find((c) => c.id === id) ?? null
    },
    async listContactsForCompany(companyId) {
      return contacts.filter((c) => c.companyId === companyId)
    },
  }
}

async function requireOpenSlot(
  store: ContactStore,
  contactId: string,
): Promise<NextAction | null> {
  const open = await store.listOpenNextActions(contactId)
  if (open.length > 1) {
    throw new Error(`Contact has more than one open Next action: ${contactId}`)
  }
  return open[0] ?? null
}

async function requireExactlyOneOpen(
  store: ContactStore,
  contactId: string,
): Promise<NextAction> {
  const open = await requireOpenSlot(store, contactId)
  if (!open) {
    throw new Error(`Contact has no open Next action: ${contactId}`)
  }
  return open
}

export function createCrm(
  store: ContactStore,
  options: { id?: () => string } = {},
): Crm {
  const nextId = options.id ?? (() => crypto.randomUUID())

  async function logActivity(
    contactId: string,
    input: LogActivityInput,
  ): Promise<Activity> {
    const contact = await store.get(contactId)
    if (!contact) throw new Error(`Contact not found: ${contactId}`)
    const activity: Activity = {
      id: nextId(),
      contactId,
      occurredAt: input.occurredAt,
      label: input.label ?? '',
      note: input.note ?? '',
    }
    return store.insertActivity(activity)
  }

  async function logCallActivity(
    contactId: string,
    input: LogCallActivityInput,
  ): Promise<Activity> {
    return logActivity(contactId, {
      occurredAt: input.occurredAt,
      label: input.label === undefined ? CALL_ACTIVITY_LABEL : input.label,
      note: input.note,
    })
  }

  return {
    async createContact(input) {
      if (input.companyId) {
        const company = await store.getCompany(input.companyId)
        if (!company) throw new Error(`Company not found: ${input.companyId}`)
      }
      const contact: Contact = {
        id: nextId(),
        name: input.name,
        phone: input.phone,
        company: input.company ?? '',
        companyId: input.companyId ?? null,
      }
      return store.insert(contact)
    },

    async updateContact(id, input) {
      const existing = await store.get(id)
      if (!existing) throw new Error(`Contact not found: ${id}`)
      if (input.companyId) {
        const company = await store.getCompany(input.companyId)
        if (!company) throw new Error(`Company not found: ${input.companyId}`)
      }
      const contact: Contact = {
        id,
        name: input.name,
        phone: input.phone,
        // Preserve legacy free-text until cutover (#23) when omitted.
        company:
          input.company === undefined ? existing.company : (input.company ?? ''),
        companyId:
          input.companyId === undefined ? existing.companyId : input.companyId,
      }
      return store.update(contact)
    },

    async getContact(id) {
      return store.get(id)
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

    async createCompany(input) {
      const company: Company = {
        id: nextId(),
        name: input.name,
        taxId: input.taxId ?? '',
        address: input.address ?? '',
        notes: input.notes ?? '',
      }
      return store.insertCompany(company)
    },

    async updateCompany(id, input) {
      const existing = await store.getCompany(id)
      if (!existing) throw new Error(`Company not found: ${id}`)
      const company: Company = {
        id,
        name: input.name,
        taxId: input.taxId ?? '',
        address: input.address ?? '',
        notes: input.notes ?? '',
      }
      return store.updateCompany(company)
    },

    async getCompany(id) {
      return store.getCompany(id)
    },

    async listCompanies() {
      return store.listCompanies()
    },

    async searchCompanies(query) {
      const q = query.trim().toLowerCase()
      const all = await store.listCompanies()
      if (!q) return all
      return all.filter((c) => c.name.toLowerCase().includes(q))
    },

    async linkContactToCompany(contactId, companyId) {
      const existing = await store.get(contactId)
      if (!existing) throw new Error(`Contact not found: ${contactId}`)
      const company = await store.getCompany(companyId)
      if (!company) throw new Error(`Company not found: ${companyId}`)
      return store.update({ ...existing, companyId })
    },

    async unlinkContactFromCompany(contactId) {
      const existing = await store.get(contactId)
      if (!existing) throw new Error(`Contact not found: ${contactId}`)
      return store.update({ ...existing, companyId: null })
    },

    async listContactsForCompany(companyId) {
      return store.listContactsForCompany(companyId)
    },

    async addNote(contactId, body) {
      const contact = await store.get(contactId)
      if (!contact) throw new Error(`Contact not found: ${contactId}`)
      const note: Note = {
        id: nextId(),
        contactId,
        body,
      }
      return store.insertNote(note)
    },

    async updateNote(noteId, body) {
      const existing = await store.getNote(noteId)
      if (!existing) throw new Error(`Note not found: ${noteId}`)
      return store.updateNote({ ...existing, body })
    },

    async clearNote(noteId) {
      const existing = await store.getNote(noteId)
      if (!existing) throw new Error(`Note not found: ${noteId}`)
      await store.deleteNote(noteId)
    },

    async listNotes(contactId) {
      return store.listNotes(contactId)
    },

    logActivity,
    logCallActivity,

    async listActivities(contactId) {
      const listed = await store.listActivities(contactId)
      return [...listed].sort(
        (a, b) => a.occurredAt.getTime() - b.occurredAt.getTime(),
      )
    },

    async setNextAction(contactId, input) {
      const contact = await store.get(contactId)
      if (!contact) throw new Error(`Contact not found: ${contactId}`)
      const open = await requireOpenSlot(store, contactId)
      if (open) {
        throw new Error(`Contact already has an open Next action: ${contactId}`)
      }
      const nextAction: NextAction = {
        id: nextId(),
        contactId,
        what: input.what,
        when: input.when,
      }
      return store.insertNextAction(nextAction)
    },

    async updateNextAction(contactId, input) {
      const contact = await store.get(contactId)
      if (!contact) throw new Error(`Contact not found: ${contactId}`)
      const existing = await requireExactlyOneOpen(store, contactId)
      return store.updateNextAction({
        ...existing,
        what: input.what,
        when: input.when,
      })
    },

    async clearNextAction(contactId) {
      const contact = await store.get(contactId)
      if (!contact) throw new Error(`Contact not found: ${contactId}`)
      const existing = await requireExactlyOneOpen(store, contactId)
      await store.deleteNextAction(existing.id)
    },

    async getOpenNextAction(contactId) {
      return requireOpenSlot(store, contactId)
    },

    async listOpenNextActions() {
      return store.listOpenNextActions()
    },
  }
}

/** Build a `tel:` href for dialing a Contact phone from the CRM. */
export function phoneDialHref(phone: string): string {
  return `tel:${phone.trim().replace(/\s+/g, '')}`
}
