import type { SupabaseClient } from '@supabase/supabase-js'
import type { Contact, ContactStore } from './crm'

type ContactRow = {
  id: string
  name: string
  phone: string
  company: string
}

function toContact(row: ContactRow): Contact {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    company: row.company,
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

    async list() {
      const { data, error } = await client
        .from('contacts')
        .select('id, name, phone, company')
        .order('created_at', { ascending: true })

      if (error) throw error
      return ((data ?? []) as ContactRow[]).map(toContact)
    },
  }
}
