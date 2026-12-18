import { Link, Outlet, useRouterState } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useCrm } from './crm-context'
import { appPaths } from './paths'

export function AuthenticatedLayout() {
  const { t } = useTranslation()
  const crm = useCrm()
  const pathname = useRouterState({ select: (s) => s.location.pathname })

  if (!crm) {
    return (
      <main className="panel">
        <p className="lede">{t('shell.crmUnavailable')}</p>
      </main>
    )
  }

  const onCompanies =
    pathname === appPaths.companies || pathname.startsWith('/companies/')

  return (
    <>
      <nav className="area-nav" aria-label={t('shell.nav.label')}>
        <Link
          to="/"
          className={onCompanies ? 'area-nav-link' : 'area-nav-link active'}
        >
          {t('shell.nav.contacts')}
        </Link>
        <Link
          to="/companies"
          className={onCompanies ? 'area-nav-link active' : 'area-nav-link'}
        >
          {t('shell.nav.companies')}
        </Link>
      </nav>
      <Outlet />
    </>
  )
}
