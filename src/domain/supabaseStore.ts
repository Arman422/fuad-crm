import type { SupabaseClient } from '@supabase/supabase-js'
import type {
  Activity,
  Company,
  Contact,
  ContactStore,
  NextAction,
  Note,
} from './crm'

type ContactRow = {
  id: string
  name: string
  phone: string
  company: string
  company_id: string | null
}

type CompanyRow = {
  id: string
  name: string
  tax_id: string
  address: string
  notes: string
}

type NoteRow = {
  id: string
  contact_id: string
  body: string
}

type ActivityRow = {
  id: string
  contact_id: string
  occurred_at: string
  label: string
  note: string
}

type NextActionRow = {
  id: string
  contact_id: string
  what: string
  due_on: string
}

function toContact(row: ContactRow): Contact {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    company: row.company,
    companyId: row.company_id,
  }
}

const CONTACT_COLUMNS = 'id, name, phone, company, company_id' as const

function toCompany(row: CompanyRow): Company {
  return {
    id: row.id,
    name: row.name,
    taxId: row.tax_id,
    address: row.address,
    notes: row.notes,
  }
}

function toNote(row: NoteRow): Note {
  return {
    id: row.id,
    contactId: row.contact_id,
    body: row.body,
  }
}

function toActivity(row: ActivityRow): Activity {
  return {
    id: row.id,
    contactId: row.contact_id,
    occurredAt: new Date(row.occurred_at),
    label: row.label,
    note: row.note,
  }
}

/** Persist calendar day as DATE; domain keeps a UTC midnight Date. */
function toDueOn(when: Date): string {
  return when.toISOString().slice(0, 10)
}

function fromDueOn(dueOn: string): Date {
  return new Date(`${dueOn}T00:00:00.000Z`)
}

function toNextAction(row: NextActionRow): NextAction {
  return {
    id: row.id,
    contactId: row.contact_id,
    what: row.what,
    when: fromDueOn(row.due_on),
  }
}

/** Persistence adapter: Supabase rows ↔ domain ContactStore. */
export function createSupabaseStore(client: SupabaseClient): ContactStore {
  return {
    async insert(contact) {
      const { data, error } = await client
        .from('contacts')
        .insert({
          id: contact.id,
          name: contact.name,
          phone: contact.phone,
          company: contact.company,
          company_id: contact.companyId,
        })
        .select(CONTACT_COLUMNS)
        .single()

      if (error) throw error
      return toContact(data as ContactRow)
    },

    async update(contact) {
      const { data, error } = await client
        .from('contacts')
        .update({
          name: contact.name,
          phone: contact.phone,
          company: contact.company,
          company_id: contact.companyId,
        })
        .eq('id', contact.id)
        .select(CONTACT_COLUMNS)
        .single()

      if (error) throw error
      return toContact(data as ContactRow)
    },

    async list() {
      const { data, error } = await client
        .from('contacts')
        .select(CONTACT_COLUMNS)
        .order('created_at', { ascending: true })

      if (error) throw error
      return ((data ?? []) as ContactRow[]).map(toContact)
    },

    async get(id) {
      const { data, error } = await client
        .from('contacts')
        .select(CONTACT_COLUMNS)
        .eq('id', id)
        .maybeSingle()

      if (error) throw error
      return data ? toContact(data as ContactRow) : null
    },

    async insertNote(note) {
      const { data, error } = await client
        .from('contact_notes')
        .insert({
          id: note.id,
          contact_id: note.contactId,
          body: note.body,
        })
        .select('id, contact_id, body')
        .single()

      if (error) throw error
      return toNote(data as NoteRow)
    },

    async getNote(id) {
      const { data, error } = await client
        .from('contact_notes')
        .select('id, contact_id, body')
        .eq('id', id)
        .maybeSingle()

      if (error) throw error
      return data ? toNote(data as NoteRow) : null
    },

    async updateNote(note) {
      const { data, error } = await client
        .from('contact_notes')
        .update({ body: note.body })
        .eq('id', note.id)
        .select('id, contact_id, body')
        .single()

      if (error) throw error
      return toNote(data as NoteRow)
    },

    async deleteNote(id) {
      const { error } = await client.from('contact_notes').delete().eq('id', id)
      if (error) throw error
    },

    async listNotes(contactId) {
      const { data, error } = await client
        .from('contact_notes')
        .select('id, contact_id, body')
        .eq('contact_id', contactId)
        .order('created_at', { ascending: true })

      if (error) throw error
      return ((data ?? []) as NoteRow[]).map(toNote)
    },

    async insertActivity(activity) {
      const { data, error } = await client
        .from('activities')
        .insert({
          id: activity.id,
          contact_id: activity.contactId,
          occurred_at: activity.occurredAt.toISOString(),
          label: activity.label,
          note: activity.note,
        })
        .select('id, contact_id, occurred_at, label, note')
        .single()

      if (error) throw error
      return toActivity(data as ActivityRow)
    },

    async listActivities(contactId) {
      const { data, error } = await client
        .from('activities')
        .select('id, contact_id, occurred_at, label, note')
        .eq('contact_id', contactId)
        .order('occurred_at', { ascending: true })

      if (error) throw error
      return ((data ?? []) as ActivityRow[]).map(toActivity)
    },

    async insertNextAction(nextAction) {
      const { data, error } = await client
        .from('next_actions')
        .insert({
          id: nextAction.id,
          contact_id: nextAction.contactId,
          what: nextAction.what,
          due_on: toDueOn(nextAction.when),
        })
        .select('id, contact_id, what, due_on')
        .single()

      if (error) throw error
      return toNextAction(data as NextActionRow)
    },

    async updateNextAction(nextAction) {
      const { data, error } = await client
        .from('next_actions')
        .update({
          what: nextAction.what,
          due_on: toDueOn(nextAction.when),
        })
        .eq('id', nextAction.id)
        .select('id, contact_id, what, due_on')
        .single()

      if (error) throw error
      return toNextAction(data as NextActionRow)
    },

    async deleteNextAction(id) {
      const { error } = await client.from('next_actions').delete().eq('id', id)
      if (error) throw error
    },

    async listOpenNextActions(contactId) {
      let query = client
        .from('next_actions')
        .select('id, contact_id, what, due_on')
        .order('due_on', { ascending: true })

      if (contactId !== undefined) {
        query = query.eq('contact_id', contactId)
      }

      const { data, error } = await query
      if (error) throw error
      return ((data ?? []) as NextActionRow[]).map(toNextAction)
    },

    async insertCompany(company) {
      const { data, error } = await client
        .from('companies')
        .insert({
          id: company.id,
          name: company.name,
          tax_id: company.taxId,
          address: company.address,
          notes: company.notes,
        })
        .select('id, name, tax_id, address, notes')
        .single()

      if (error) throw error
      return toCompany(data as CompanyRow)
    },

    async updateCompany(company) {
      const { data, error } = await client
        .from('companies')
        .update({
          name: company.name,
          tax_id: company.taxId,
          address: company.address,
          notes: company.notes,
        })
        .eq('id', company.id)
        .select('id, name, tax_id, address, notes')
        .single()

      if (error) throw error
      return toCompany(data as CompanyRow)
    },

    async listCompanies() {
      const { data, error } = await client
        .from('companies')
        .select('id, name, tax_id, address, notes')
        .order('created_at', { ascending: true })

      if (error) throw error
      return ((data ?? []) as CompanyRow[]).map(toCompany)
    },

    async getCompany(id) {
      const { data, error } = await client
        .from('companies')
        .select('id, name, tax_id, address, notes')
        .eq('id', id)
        .maybeSingle()

      if (error) throw error
      return data ? toCompany(data as CompanyRow) : null
    },

    async listContactsForCompany(companyId) {
      const { data, error } = await client
        .from('contacts')
        .select(CONTACT_COLUMNS)
        .eq('company_id', companyId)
        .order('created_at', { ascending: true })

      if (error) throw error
      return ((data ?? []) as ContactRow[]).map(toContact)
    },
  }
}
