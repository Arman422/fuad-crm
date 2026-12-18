export const appPaths = {
  contacts: '/',
  contactCreate: '/contacts/new',
  contactDetail: (contactId: string) => `/contacts/${contactId}`,
  companies: '/companies',
  companyCreate: '/companies/new',
  companyDetail: (companyId: string) => `/companies/${companyId}`,
} as const

export type MatchedAppRoute =
  | { name: 'contacts' }
  | { name: 'contact-create' }
  | { name: 'contact-detail'; contactId: string }
  | { name: 'companies' }
  | { name: 'company-create' }
  | { name: 'company-detail'; companyId: string }

/** Match pathname to the CRM screen map (path seam for routing). */
export function matchAppPath(pathname: string): MatchedAppRoute | null {
  if (pathname === appPaths.contacts) return { name: 'contacts' }
  if (pathname === appPaths.contactCreate) return { name: 'contact-create' }
  if (pathname === appPaths.companies) return { name: 'companies' }
  if (pathname === appPaths.companyCreate) return { name: 'company-create' }

  const contactDetail = pathname.match(/^\/contacts\/([^/]+)$/)
  if (contactDetail && contactDetail[1] !== 'new') {
    return { name: 'contact-detail', contactId: contactDetail[1] }
  }

  const companyDetail = pathname.match(/^\/companies\/([^/]+)$/)
  if (companyDetail && companyDetail[1] !== 'new') {
    return { name: 'company-detail', companyId: companyDetail[1] }
  }

  return null
}
