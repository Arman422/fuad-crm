import { describe, expect, it } from 'vitest'
import {
  fromDateInputValue,
  toDateInputValue,
  toDatetimeLocalValue,
} from './dates'

describe('dates civil-day and input helpers', () => {
  it('round-trips a civil day through date input values', () => {
    const when = new Date('2025-03-21T00:00:00.000Z')

    expect(toDateInputValue(when)).toBe('2025-03-21')
    expect(fromDateInputValue('2025-03-21')).toEqual(when)
  })

  it('formats local wall time for datetime-local inputs', () => {
    const occurredAt = new Date(2025, 2, 21, 14, 30)

    expect(toDatetimeLocalValue(occurredAt)).toBe('2025-03-21T14:30')
  })
})
