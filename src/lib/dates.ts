/** Calendar day for `<input type="date">` / Next action when (UTC midnight). */
export function toDateInputValue(date: Date): string {
  return date.toISOString().slice(0, 10)
}

export function fromDateInputValue(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`)
}

/** Local wall time for `<input type="datetime-local">` / Activity occurredAt. */
export function toDatetimeLocalValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function formatOccurredAt(date: Date): string {
  return date.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

export function formatNextActionWhen(date: Date): string {
  return date.toLocaleDateString(undefined, {
    dateStyle: 'medium',
    timeZone: 'UTC',
  })
}
