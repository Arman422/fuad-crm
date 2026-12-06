import { describe, expect, it } from 'vitest'
import { getDirection, setDirection } from './direction'

describe('direction', () => {
  it('sets document direction to rtl', () => {
    const root = { dir: '' }

    setDirection('rtl', root)

    expect(root.dir).toBe('rtl')
  })

  it('sets document direction to ltr', () => {
    const root = { dir: 'rtl' }

    setDirection('ltr', root)

    expect(root.dir).toBe('ltr')
  })

  it('reads the current direction from the document', () => {
    const root = { dir: '' }

    setDirection('rtl', root)

    expect(getDirection(root)).toBe('rtl')
  })

  it('keeps an override until direction is set again', () => {
    const root = { dir: '' }

    setDirection('rtl', root)
    setDirection('ltr', root)

    expect(getDirection(root)).toBe('ltr')
    expect(root.dir).toBe('ltr')
  })

  it('rejects an unset document direction when reading', () => {
    const root = { dir: '' }

    expect(() => getDirection(root)).toThrow(/Unexpected document direction/)
  })
})
