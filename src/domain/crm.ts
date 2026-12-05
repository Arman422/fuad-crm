export type Contact = {
  id: string
  name: string
  phone: string
  company: string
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

export type CreateContactInput = {
  name: string
  phone: string
  company?: string
}

export type UpdateContactInput = CreateContactInput

export type LogActivityInput = {
  occurredAt: Date
  label?: string
  note?: string
}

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
}

export type Crm = {
  createContact(input: CreateContactInput): Promise<Contact>
  updateContact(id: string, input: UpdateContactInput): Promise<Contact>
  getContact(id: string): Promise<Contact | null>
  listContacts(): Promise<Contact[]>
  searchContacts(query: string): Promise<Contact[]>
  addNote(contactId: string, body: string): Promise<Note>
  updateNote(noteId: string, body: string): Promise<Note>
  clearNote(noteId: string): Promise<void>
  listNotes(contactId: string): Promise<Note[]>
  logActivity(contactId: string, input: LogActivityInput): Promise<Activity>
  logCallActivity(contactId: string, input: LogCallActivityInput): Promise<Activity>
  listActivities(contactId: string): Promise<Activity[]>
}

export function createMemoryStore(): ContactStore {
  const contacts: Contact[] = []
  const notes: Note[] = []
  const activities: Activity[] = []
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
  }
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
      const contact: Contact = {
        id: nextId(),
        name: input.name,
        phone: input.phone,
        company: input.company ?? '',
      }
      return store.insert(contact)
    },

    async updateContact(id, input) {
      const existing = await store.get(id)
      if (!existing) throw new Error(`Contact not found: ${id}`)
      const contact: Contact = {
        id,
        name: input.name,
        phone: input.phone,
        company: input.company ?? '',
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
  }
}

/** Build a `tel:` href for dialing a Contact phone from the CRM. */
export function phoneDialHref(phone: string): string {
  return `tel:${phone.trim().replace(/\s+/g, '')}`
}
