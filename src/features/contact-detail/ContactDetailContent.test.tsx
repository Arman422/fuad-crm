import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, describe, expect, it } from 'vitest'
import { initLocale, setLanguage, t } from '../../lib/locale'
import { ContactDetailContent } from './ContactDetailContent'
import type { ContactDetailModel, ContactDetailSnapshot } from './model'

function readySnapshot(
  partial: Partial<ContactDetailSnapshot> = {},
): ContactDetailSnapshot {
  return {
    status: 'ready',
    loadError: null,
    contact: {
      id: 'c1',
      name: 'Sara N.',
      phone: '+98 912 000 1111',
      company: 'Tehran Materials',
    },
    notes: [],
    activities: [],
    nextAction: null,
    name: 'Sara N.',
    phone: '+98 912 000 1111',
    company: 'Tehran Materials',
    newNote: '',
    editingNoteId: null,
    editingBody: '',
    nextWhat: '',
    nextWhen: '2026-03-05',
    occurredAt: '2026-03-05T12:00',
    activityLabel: '',
    activityNote: '',
    loggingCall: false,
    saveError: null,
    noteError: null,
    nextError: null,
    activityError: null,
    busy: false,
    ...partial,
  }
}

const model = {
  getSnapshot: () => readySnapshot(),
  subscribe: () => () => {},
  load: async () => {},
  setName: () => {},
  setPhone: () => {},
  setCompany: () => {},
  setNewNote: () => {},
  beginEditNote: () => {},
  cancelEditNote: () => {},
  setEditingBody: () => {},
  setNextWhat: () => {},
  setNextWhen: () => {},
  setOccurredAt: () => {},
  setActivityLabel: () => {},
  setActivityNote: () => {},
  saveContact: async () => {},
  addNote: async () => {},
  saveNoteEdit: async () => {},
  clearNote: async () => {},
  saveNextAction: async () => {},
  clearNextAction: async () => {},
  prepareCallLog: () => {},
  logActivity: async () => {},
} satisfies ContactDetailModel

describe('ContactDetailContent locale chrome', () => {
  beforeEach(() => {
    initLocale({ language: 'fa', dirRoot: { dir: '' } })
  })

  it('renders Farsi contact-detail chrome from the catalog', () => {
    const html = renderToStaticMarkup(
      createElement(ContactDetailContent, {
        snapshot: readySnapshot(),
        model,
        onBack: () => {},
      }),
    )

    expect(html).toContain(t('contactDetail.back'))
    expect(html).toContain(t('contactDetail.lede'))
    expect(html).toContain(t('contactDetail.call'))
    expect(html).toContain(t('contactDetail.logCall'))
    expect(html).toContain(t('contactDetail.nextAction.title'))
    expect(html).toContain(t('contactDetail.activities.title'))
    expect(html).toContain(t('contactDetail.notes.title'))
    expect(html).toContain(t('contactDetail.activityLabels.call'))
    expect(html).toContain(t('contactDetail.activityLabels.visit'))
    expect(html).toContain(t('contactDetail.activityLabels.message'))
    expect(html).toContain(t('contactDetail.nextAction.empty'))
    expect(html).toContain(t('contactDetail.activities.empty'))
    expect(html).toContain(t('contactDetail.notes.empty'))
    // User-defined Contact fields stay as entered
    expect(html).toContain('Sara N.')
    expect(html).toContain('Tehran Materials')
  })

  it('renders missing-state chrome from the catalog', () => {
    const html = renderToStaticMarkup(
      createElement(ContactDetailContent, {
        snapshot: readySnapshot({
          status: 'missing',
          contact: null,
          loadError: t('contactDetail.errors.notFound'),
        }),
        model,
        onBack: () => {},
      }),
    )

    expect(html).toContain(t('contactDetail.title'))
    expect(html).toContain(t('contactDetail.back'))
    expect(html).toContain(t('contactDetail.errors.notFound'))
  })

  it('renders English chrome when language is en', () => {
    setLanguage('en', { dirRoot: { dir: '' } })

    const html = renderToStaticMarkup(
      createElement(ContactDetailContent, {
        snapshot: readySnapshot(),
        model,
        onBack: () => {},
      }),
    )

    expect(html).toContain('Back')
    expect(html).toContain('Next action')
    expect(html).toContain('Activities')
    expect(html).toContain('Notes')
    expect(html).toContain('call')
    expect(html).toContain('visit')
    expect(html).toContain('message')
  })
})
