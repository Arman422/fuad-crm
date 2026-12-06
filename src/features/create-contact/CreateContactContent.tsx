import type { FormEvent } from 'react'
import type {
  CreateContactModel,
  CreateContactSnapshot,
} from './model'

export function CreateContactContent({
  snapshot,
  model,
  onCancel,
  onCreated,
}: {
  snapshot: CreateContactSnapshot
  model: CreateContactModel
  onCancel: () => void
  onCreated: () => void | Promise<void>
}) {
  async function submit(event: FormEvent) {
    event.preventDefault()
    try {
      await model.submit()
      await onCreated()
    } catch {
      // Error is on the snapshot; stay on the form.
    }
  }

  return (
    <main className="panel">
      <div className="list-head">
        <h1>Add contact</h1>
        <button
          type="button"
          className="ghost"
          onClick={onCancel}
          disabled={snapshot.busy}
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
            value={snapshot.name}
            onChange={(e) => model.setName(e.target.value)}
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
            value={snapshot.phone}
            onChange={(e) => model.setPhone(e.target.value)}
            placeholder="+98 …"
            autoComplete="tel"
            required
          />
        </label>
        <label className="field">
          <span>Company (optional)</span>
          <input
            type="text"
            value={snapshot.company}
            onChange={(e) => model.setCompany(e.target.value)}
            placeholder="Company"
          />
        </label>
        {snapshot.error ? <p className="form-error">{snapshot.error}</p> : null}
        <button type="submit" className="primary" disabled={snapshot.busy}>
          {snapshot.busy ? 'Saving…' : 'Save contact'}
        </button>
      </form>
    </main>
  )
}
