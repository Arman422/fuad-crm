import {
  createRootRoute,
  createRoute,
  createRouter,
} from '@tanstack/react-router'
import { ContactDetailPage } from '../pages/ContactDetailPage'
import { ContactsPage } from '../pages/ContactsPage'
import { CreateContactPage } from '../pages/CreateContactPage'
import { AuthenticatedLayout } from './AuthenticatedLayout'

const rootRoute = createRootRoute({
  component: AuthenticatedLayout,
})

const contactsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: ContactsPage,
})

const contactCreateRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/contacts/new',
  component: CreateContactPage,
})

const contactDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/contacts/$contactId',
  component: function ContactDetailRoute() {
    const { contactId } = contactDetailRoute.useParams()
    return <ContactDetailPage contactId={contactId} />
  },
})

const routeTree = rootRoute.addChildren([
  contactsRoute,
  contactCreateRoute,
  contactDetailRoute,
])

export function createAppRouter() {
  return createRouter({
    routeTree,
    defaultPreload: 'intent',
  })
}

export type AppRouter = ReturnType<typeof createAppRouter>

declare module '@tanstack/react-router' {
  interface Register {
    router: AppRouter
  }
}
