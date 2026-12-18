import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useCrm } from '../app/crm-context'
import { useAuth } from '../features/auth'
import {
  CompaniesIndexContent,
  useCompaniesIndex,
} from '../features/companies-index'

export function CompaniesPage() {
  const { t } = useTranslation()
  const crm = useCrm()
  const navigate = useNavigate()
  const { snapshot, model: auth } = useAuth()
  const queryClient = useQueryClient()

  if (!crm) {
    return (
      <main className="panel">
        <p className="lede">{t('shell.crmUnavailable')}</p>
      </main>
    )
  }

  async function handleSignOut() {
    await auth.signOut()
    queryClient.clear()
  }

  return (
    <CompaniesPageLoaded
      crm={crm}
      busy={snapshot.busy}
      onSignOut={handleSignOut}
      onOpen={(id) => {
        void navigate({
          to: '/companies/$companyId',
          params: { companyId: id },
        })
      }}
      onAdd={() => {
        void navigate({ to: '/companies/new' })
      }}
    />
  )
}

function CompaniesPageLoaded({
  crm,
  busy,
  onSignOut,
  onOpen,
  onAdd,
}: {
  crm: NonNullable<ReturnType<typeof useCrm>>
  busy: boolean
  onSignOut: () => Promise<void>
  onOpen: (id: string) => void
  onAdd: () => void
}) {
  const index = useCompaniesIndex(crm)

  return (
    <CompaniesIndexContent
      companies={index.companies}
      query={index.query}
      error={index.error}
      busy={busy}
      onQueryChange={index.setQuery}
      onOpen={onOpen}
      onAdd={onAdd}
      onSignOut={onSignOut}
    />
  )
}
