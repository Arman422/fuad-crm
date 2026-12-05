export const appPaths = {
  contacts: '/',
  contactCreate: '/contacts/new',
  contactDetail: (contactId: string) => `/contacts/${contactId}`,
} as const

export type MatchedAppRoute =
  | { name: 'contacts' }
  | { name: 'contact-create' }
  | { name: 'contact-detail'; contactId: string }

/** Match pathname to the CRM screen map (path seam for routing). */
export function matchAppPath(pathname: string): MatchedAppRoute | null {
  if (pathname === appPaths.contacts) return { name: 'contacts' }
  if (pathname === appPaths.contactCreate) return { name: 'contact-create' }

  const detail = pathname.match(/^\/contacts\/([^/]+)$/)
  if (detail && detail[1] !== 'new') {
    return { name: 'contact-detail', contactId: detail[1] }
  }

  return null
}
