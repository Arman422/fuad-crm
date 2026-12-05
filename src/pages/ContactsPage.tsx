import type { ContactsIndexModel, ContactsIndexSnapshot } from '../features/contacts-index/model'
import { ContactsIndexContent } from '../features/contacts-index/ContactsIndexContent'

export function ContactsPage({
  snapshot,
  model,
  busy,
  onOpen,
  onAdd,
  onSignOut,
}: {
  snapshot: ContactsIndexSnapshot
  model: ContactsIndexModel
  busy: boolean
  onOpen: (id: string) => void
  onAdd: () => void
  onSignOut: () => Promise<void>
}) {
  return (
    <ContactsIndexContent
      snapshot={snapshot}
      model={model}
      busy={busy}
      onOpen={onOpen}
      onAdd={onAdd}
      onSignOut={onSignOut}
    />
  )
}
