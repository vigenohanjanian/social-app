import {expect, test} from '@jest/globals'

import {
  findSupportedAppLanguage,
  sanitizeAppLanguageSetting,
} from '#/locale/helpers'
import {APP_LANGUAGES, AppLanguage} from '#/locale/languages'

test('sanitizeAppLanguageSetting', () => {
  expect(sanitizeAppLanguageSetting('en')).toBe(AppLanguage.en)
  expect(sanitizeAppLanguageSetting('el')).toBe(AppLanguage.el)
  expect(sanitizeAppLanguageSetting('pt-BR')).toBe(AppLanguage.pt_BR)
  expect(sanitizeAppLanguageSetting('hi')).toBe(AppLanguage.hi)
  expect(sanitizeAppLanguageSetting('id')).toBe(AppLanguage.id)
  expect(sanitizeAppLanguageSetting('foo')).toBe(AppLanguage.en)
  expect(sanitizeAppLanguageSetting('en,foo')).toBe(AppLanguage.en)
  expect(sanitizeAppLanguageSetting('foo,en')).toBe(AppLanguage.en)
  expect(sanitizeAppLanguageSetting('vi')).toBe(AppLanguage.vi)
  expect(sanitizeAppLanguageSetting('ne')).toBe(AppLanguage.ne)
})

test('Turkish is not selectable as an app language', () => {
  expect(APP_LANGUAGES.some(lang => lang.code2 === AppLanguage.tr)).toBe(false)
  expect(sanitizeAppLanguageSetting('tr')).toBe(AppLanguage.en)
  expect(sanitizeAppLanguageSetting('tr,hy')).toBe(AppLanguage.hy)
  expect(findSupportedAppLanguage(['tr', 'hy'])).toBe(AppLanguage.hy)
  expect(findSupportedAppLanguage(['tr'])).toBe(AppLanguage.en)
})
