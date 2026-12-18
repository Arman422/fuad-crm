import { beforeEach, describe, expect, it } from 'vitest'
import { getDirection, setDirection } from '../direction'
import { enCatalog, faCatalog } from './catalogs'
import {
  formatNextActionWhen,
  formatOccurredAt,
  getLanguage,
  initLocale,
  setLanguage,
  t,
  toLatinDigits,
  toPersianDigits,
} from './index'

function catalogPaths(
  value: unknown,
  prefix = '',
): string[] {
  if (typeof value === 'string') {
    return prefix ? [prefix] : []
  }
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, child]) =>
      catalogPaths(child, prefix ? `${prefix}.${key}` : key),
    )
  }
  return []
}

describe('locale language and catalogs', () => {
  beforeEach(() => {
    initLocale({ language: 'fa', dirRoot: { dir: '' } })
  })

  it('returns Farsi catalog strings when language is fa', () => {
    expect(t('shell.brand')).toBe('فواد CRM')
    expect(t('shell.supabaseReady')).toBe('سوپابیس آماده است')
    expect(t('shell.offlineStub')).toBe('حالت آفلاین')
    expect(t('shell.checkingSession')).toBe('در حال بررسی نشست…')
    expect(t('shell.crmUnavailable')).toBe('CRM در دسترس نیست.')
  })

  it('returns English catalog strings when language is en', () => {
    setLanguage('en', { dirRoot: { dir: '' } })

    expect(getLanguage()).toBe('en')
    expect(t('shell.brand')).toBe('Fuad CRM')
    expect(t('shell.supabaseReady')).toBe('Supabase ready')
    expect(t('shell.offlineStub')).toBe('Offline stub')
    expect(t('shell.checkingSession')).toBe('Checking session…')
    expect(t('shell.crmUnavailable')).toBe('CRM is not available.')
  })

  it('exposes PWA chrome strings from the active catalog', () => {
    expect(t('pwa.name')).toBe('فواد CRM')
    expect(t('pwa.shortName')).toBe('فواد CRM')
    expect(t('pwa.description')).toBe(
      'مخاطبین، یادداشت‌ها و پیگیری‌های مشترک برای یک تیم کوچک.',
    )

    setLanguage('en', { dirRoot: { dir: '' } })

    expect(t('pwa.name')).toBe('Fuad CRM')
    expect(t('pwa.shortName')).toBe('Fuad CRM')
    expect(t('pwa.description')).toBe(
      'Shared contacts, notes, and follow-ups for a small team.',
    )
  })

  it('exposes feature chrome and Activity Label suggestions from catalogs', () => {
    expect(t('auth.signIn')).toBe('ورود')
    expect(t('contactsIndex.title')).toBe('مخاطبین')
    expect(t('createContact.save')).toBe('ذخیره مخاطب')
    expect(t('contactDetail.nextAction.title')).toBe('اقدام بعدی')
    expect(t('contactDetail.activityLabels.call')).toBe('تماس')
    expect(t('contactDetail.activityLabels.visit')).toBe('بازدید')
    expect(t('contactDetail.activityLabels.message')).toBe('پیام')
    expect(t('contactDetail.errors.notFound')).toBe('مخاطب پیدا نشد')
    expect(t('shell.nav.companies')).toBe('شرکت‌ها')
    expect(t('companiesIndex.title')).toBe('شرکت‌ها')
    expect(t('createCompany.save')).toBe('ذخیره شرکت')
    expect(t('companyDetail.errors.notFound')).toBe('شرکت پیدا نشد')

    setLanguage('en', { dirRoot: { dir: '' } })

    expect(t('auth.signIn')).toBe('Sign in')
    expect(t('contactsIndex.title')).toBe('Contacts')
    expect(t('createContact.save')).toBe('Save contact')
    expect(t('contactDetail.nextAction.title')).toBe('Next action')
    expect(t('contactDetail.activityLabels.call')).toBe('call')
    expect(t('contactDetail.activityLabels.visit')).toBe('visit')
    expect(t('contactDetail.activityLabels.message')).toBe('message')
    expect(t('contactDetail.errors.notFound')).toBe('Contact not found')
    expect(t('shell.nav.companies')).toBe('Companies')
    expect(t('companiesIndex.title')).toBe('Companies')
    expect(t('createCompany.save')).toBe('Save company')
    expect(t('companyDetail.errors.notFound')).toBe('Company not found')
  })

  it('keeps en and fa catalogs on the same key paths', () => {
    expect(catalogPaths(faCatalog).sort()).toEqual(catalogPaths(enCatalog).sort())
  })
})

describe('locale applies default direction through Direction', () => {
  it('sets RTL when language becomes fa', () => {
    const dirRoot = { dir: 'ltr' }

    setLanguage('fa', { dirRoot })

    expect(getDirection(dirRoot)).toBe('rtl')
    expect(getLanguage()).toBe('fa')
  })

  it('sets LTR when language becomes en', () => {
    const dirRoot = { dir: 'rtl' }

    setLanguage('en', { dirRoot })

    expect(getDirection(dirRoot)).toBe('ltr')
    expect(getLanguage()).toBe('en')
  })

  it('keeps a Direction override after language has been set', () => {
    const dirRoot = { dir: '' }

    setLanguage('fa', { dirRoot })
    expect(getDirection(dirRoot)).toBe('rtl')

    setDirection('ltr', dirRoot)

    expect(getDirection(dirRoot)).toBe('ltr')
    expect(getLanguage()).toBe('fa')
  })

  it('sets document language and title from the active catalog', () => {
    const langRoot = { lang: '' }
    const titleRoot = { title: '' }

    setLanguage('fa', { dirRoot: { dir: '' }, langRoot, titleRoot })

    expect(langRoot.lang).toBe('fa')
    expect(titleRoot.title).toBe('فواد CRM')

    setLanguage('en', { dirRoot: { dir: '' }, langRoot, titleRoot })

    expect(langRoot.lang).toBe('en')
    expect(titleRoot.title).toBe('Fuad CRM')
  })
})

describe('locale digit helpers', () => {
  it('converts Latin digits to Persian digits at the formatting edge', () => {
    expect(toPersianDigits('Next action on 1403/01/15')).toBe('Next action on ۱۴۰۳/۰۱/۱۵')
    expect(toPersianDigits('42')).toBe('۴۲')
  })

  it('converts Persian digits to Latin digits at the formatting edge', () => {
    expect(toLatinDigits('۱۴۰۳/۰۱/۱۵')).toBe('1403/01/15')
    expect(toLatinDigits('۴۲')).toBe('42')
  })

  it('only transforms digit characters and leaves surrounding text intact', () => {
    expect(toPersianDigits('invoice 12')).toBe('invoice ۱۲')
    expect(toLatinDigits('یادداشت علی')).toBe('یادداشت علی')
  })
})

describe('locale date display', () => {
  beforeEach(() => {
    initLocale({ language: 'fa', dirRoot: { dir: '' } })
  })

  it('formats Next action when as Jalali with Persian digits under Farsi', () => {
    // 2025-03-21 civil day is ۱ فروردین ۱۴۰۴
    expect(formatNextActionWhen(new Date('2025-03-21T00:00:00.000Z'))).toBe(
      '۱ فروردین ۱۴۰۴',
    )
  })

  it('formats Activity times as Jalali with Persian digits under Farsi', () => {
    expect(formatOccurredAt(new Date(2025, 2, 21, 14, 30))).toBe(
      '۱ فروردین ۱۴۰۴، ۱۴:۳۰',
    )
  })

  it('formats Next action when and Activity times in Gregorian under English', () => {
    setLanguage('en', { dirRoot: { dir: '' } })

    expect(formatNextActionWhen(new Date('2025-03-21T00:00:00.000Z'))).toBe(
      'Mar 21, 2025',
    )
    expect(formatOccurredAt(new Date(2025, 2, 21, 14, 30))).toBe(
      'Mar 21, 2025, 2:30 PM',
    )
  })
})
