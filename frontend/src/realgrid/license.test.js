import { expect, test } from 'vitest'
import { normalizeLicense } from './license'

test('accepts dotenv values and quoted JS literals without changing the key', () => {
  expect(normalizeLicense()).toBe('')
  expect(normalizeLicense(' "example=="\u003b ')).toBe('example==')
  expect(normalizeLicense("'example==';")).toBe('example==')
  expect(normalizeLicense('example==')).toBe('example==')
})
