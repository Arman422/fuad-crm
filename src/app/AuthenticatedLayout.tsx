import { Outlet } from '@tanstack/react-router'
import { useCrm } from './crm-context'

export function AuthenticatedLayout() {
  const crm = useCrm()

  if (!crm) {
    return (
      <main className="panel">
        <p className="lede">CRM is not available.</p>
      </main>
    )
  }

  return <Outlet />
}
