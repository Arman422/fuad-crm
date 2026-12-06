import { Outlet } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useCrm } from './crm-context'

export function AuthenticatedLayout() {
  const { t } = useTranslation()
  const crm = useCrm()

  if (!crm) {
    return (
      <main className="panel">
        <p className="lede">{t('shell.crmUnavailable')}</p>
      </main>
    )
  }

  return <Outlet />
}
