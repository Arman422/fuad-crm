import type { SupabaseClient } from '@supabase/supabase-js'
import type { Activity, Contact, ContactStore, Note } from './crm'

type ContactRow = {
  id: string
  name: string
  phone: string
  company: string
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

function toContact(row: ContactRow): Contact {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    company: row.company,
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
        })
        .select('id, name, phone, company')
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
        })
        .eq('id', contact.id)
        .select('id, name, phone, company')
        .single()

      if (error) throw error
      return toContact(data as ContactRow)
    },

    async list() {
      const { data, error } = await client
        .from('contacts')
        .select('id, name, phone, company')
        .order('created_at', { ascending: true })

      if (error) throw error
      return ((data ?? []) as ContactRow[]).map(toContact)
    },

    async get(id) {
      const { data, error } = await client
        .from('contacts')
        .select('id, name, phone, company')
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
  }
}
