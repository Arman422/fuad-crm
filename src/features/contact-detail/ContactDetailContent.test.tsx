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
      company: '',
      companyId: 'co1',
    },
    notes: [],
    activities: [],
    nextAction: null,
    name: 'Sara N.',
    phone: '+98 912 000 1111',
    companyId: 'co1',
    companyName: 'Tehran Materials',
    companies: [
      {
        id: 'co1',
        name: 'Tehran Materials',
        taxId: '',
        address: '',
        notes: '',
      },
    ],
    newCompanyName: '',
    creatingCompany: false,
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
  selectCompany: () => {},
  setNewCompanyName: () => {},
  beginCreateCompany: () => {},
  cancelCreateCompany: () => {},
  createAndLinkCompany: async () => {},
  unlinkCompany: () => {},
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

    expect(html).toContain('Sara N.')
    expect(html).toContain(t('contactDetail.back'))
    expect(html).toContain(t('contactDetail.linkedCompany'))
    expect(html).toContain(t('contactDetail.save'))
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
    expect(html).toContain('Save contact')
  })
})
