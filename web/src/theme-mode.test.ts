import { expect, test } from 'vitest'
import { ThemeMode, toThemeMode } from './theme-mode'

test('the stored mode is used', () => {
  expect(toThemeMode('light')).toBe(ThemeMode.Light)
  expect(toThemeMode('dark')).toBe(ThemeMode.Dark)
})

test('with nothing stored, or with a wrong value, the first mode is dark', () => {
  expect(toThemeMode(null)).toBe(ThemeMode.Dark)
  expect(toThemeMode('blue')).toBe(ThemeMode.Dark)
})
