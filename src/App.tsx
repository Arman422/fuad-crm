import { useMemo } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import { createCrm } from './domain/crm'
import { createSupabaseStore } from './domain/supabaseStore'
import { CrmProvider } from './app/crm-context'
import { createAppQueryClient } from './app/query-client'
import { createAppRouter } from './app/router'
import { AuthProvider, LoginContent, useAuth } from './features/auth'
import { getSupabase, isSupabaseConfigured } from './lib/supabase'
import './App.css'

export default function App() {
  return (
    <div className="app">
      <header className="topbar">
        <strong className="brand">Fuad CRM</strong>
        <span className={`badge ${isSupabaseConfigured ? 'ok' : 'warn'}`}>
          {isSupabaseConfigured ? 'Supabase ready' : 'Offline stub'}
        </span>
      </header>

      <AuthProvider getClient={getSupabase}>
        <AppBody />
      </AuthProvider>
    </div>
  )
}

function AppBody() {
  const { snapshot, model } = useAuth()

  const crm = useMemo(() => {
    const client = getSupabase()
    if (!client) return null
    return createCrm(createSupabaseStore(client))
  }, [])

  const queryClient = useMemo(() => createAppQueryClient(), [])
  const router = useMemo(() => createAppRouter(), [])

  if (snapshot.status === 'loading') {
    return (
      <main className="panel">
        <p className="lede">Checking session…</p>
      </main>
    )
  }

  if (snapshot.status === 'signedOut') {
    return <LoginContent snapshot={snapshot} model={model} />
  }

  return (
    <QueryClientProvider client={queryClient}>
      <CrmProvider crm={crm}>
        <RouterProvider router={router} />
      </CrmProvider>
    </QueryClientProvider>
  )
}
