import { describe, expect, it } from 'vitest'
import { createCrm, createMemoryStore } from '../../domain/crm'
import {
  companiesIndexQueryKey,
  loadCompaniesIndex,
} from './loadCompaniesIndex'

async function seeded() {
  const crm = createCrm(createMemoryStore())
  const tehran = await crm.createCompany({ name: 'Tehran Materials' })
  const pars = await crm.createCompany({ name: 'Pars Steel' })
  return { crm, tehran, pars }
}

describe('companiesIndexQueryKey', () => {
  it('nests the search query under a shared companies-index prefix', () => {
    expect(companiesIndexQueryKey('')).toEqual(['companies-index', ''])
    expect(companiesIndexQueryKey('tehran')).toEqual([
      'companies-index',
      'tehran',
    ])
  })
})

describe('loadCompaniesIndex', () => {
  it('loads Companies for a blank query', async () => {
    const { crm, tehran, pars } = await seeded()

    const result = await loadCompaniesIndex(crm, '')

    expect(result.companies).toEqual([tehran, pars])
  })

  it('searches when the query is non-empty', async () => {
    const { crm, tehran } = await seeded()

    const result = await loadCompaniesIndex(crm, 'tehran')

    expect(result.companies).toEqual([tehran])
  })

  it('propagates Crm load failures', async () => {
    const crm = createCrm(createMemoryStore())
    const broken = {
      ...crm,
      async listCompanies() {
        throw new Error('boom')
      },
    }

    await expect(loadCompaniesIndex(broken, '')).rejects.toThrow('boom')
  })
})
