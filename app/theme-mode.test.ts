import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ThemeMode, toThemeMode } from './theme-mode'

test('the mode in the cookie is used', () => {
  assert.equal(toThemeMode('light'), ThemeMode.Light)
  assert.equal(toThemeMode('dark'), ThemeMode.Dark)
})

test('without a cookie, or with a wrong one, the first mode is dark', () => {
  assert.equal(toThemeMode(undefined), ThemeMode.Dark)
  assert.equal(toThemeMode('blue'), ThemeMode.Dark)
})
