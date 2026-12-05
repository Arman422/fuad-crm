import { Outlet } from '@tanstack/react-router'
import { useContactsIndex } from '../features/contacts-index/useContactsIndex'
import { ContactsIndexProvider } from './contacts-index-context'
import { useCrm } from './crm-context'
import { useShellActions } from './shell-actions-context'

export function AuthenticatedLayout() {
  const crm = useCrm()
  const { onSignOut } = useShellActions()
  const { model, snapshot } = useContactsIndex(crm, Boolean(crm))

  if (!crm || !model) {
    return (
      <main className="panel">
        <p className="lede">CRM is not available.</p>
      </main>
    )
  }

  return (
    <ContactsIndexProvider value={{ model, snapshot, onSignOut }}>
      <Outlet />
    </ContactsIndexProvider>
  )
}
