import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { createCrm, createMemoryStore } from '../domain/crm'
import { CrmProvider, useCrm } from './crm-context'

function Probe() {
  const crm = useCrm()
  return createElement('span', null, crm ? 'crm' : 'null')
}

describe('CrmProvider / useCrm', () => {
  it('provides the given Crm instance to consumers', () => {
    const crm = createCrm(createMemoryStore())
    const html = renderToStaticMarkup(
      createElement(CrmProvider, { crm, children: createElement(Probe) }),
    )
    expect(html).toBe('<span>crm</span>')
  })

  it('provides null when Crm is unavailable', () => {
    const html = renderToStaticMarkup(
      createElement(CrmProvider, {
        crm: null,
        children: createElement(Probe),
      }),
    )
    expect(html).toBe('<span>null</span>')
  })

  it('throws when useCrm is called outside CrmProvider', () => {
    expect(() => renderToStaticMarkup(createElement(Probe))).toThrow(
      /CrmProvider/,
    )
  })
})
