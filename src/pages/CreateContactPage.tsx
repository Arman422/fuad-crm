import { useState, type FormEvent } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useQueryClient } from '@tanstack/react-query'
import type { CreateContactInput } from '../domain/crm'
import { useCrm } from '../app/crm-context'
import { afterCreateContact } from '../app/navigation'
import { invalidateContactsIndex } from '../features/contacts-index/invalidateContactsIndex'

export function CreateContactPage() {
  const crm = useCrm()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [busy, setBusy] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [company, setCompany] = useState('')
  const [error, setError] = useState<string | null>(null)

  function goToContacts() {
    void navigate({ to: '/' })
  }

  async function onCreate(input: CreateContactInput) {
    if (!crm) throw new Error('CRM is not available')
    setBusy(true)
    try {
      await crm.createContact(input)
      await afterCreateContact({
        invalidateIndex: () => invalidateContactsIndex(queryClient),
        goToContacts,
      })
    } finally {
      setBusy(false)
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    try {
      await onCreate({
        name: name.trim(),
        phone: phone.trim(),
        company: company.trim() || undefined,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save contact')
    }
  }

  return (
    <main className="panel">
      <div className="list-head">
        <h1>Add contact</h1>
        <button
          type="button"
          className="ghost"
          onClick={goToContacts}
          disabled={busy}
        >
          Cancel
        </button>
      </div>
      <p className="lede">Name and phone are enough. Company text is optional.</p>

      <form onSubmit={submit}>
        <label className="field">
          <span>Name</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name"
            autoComplete="name"
            required
          />
        </label>
        <label className="field">
          <span>Phone</span>
          <input
            type="tel"
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+98 …"
            autoComplete="tel"
            required
          />
        </label>
        <label className="field">
          <span>Company (optional)</span>
          <input
            type="text"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Company"
          />
        </label>
        {error ? <p className="form-error">{error}</p> : null}
        <button type="submit" className="primary" disabled={busy}>
          {busy ? 'Saving…' : 'Save contact'}
        </button>
      </form>
    </main>
  )
}
