import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Permission, Role, ROLE_PERMISSIONS } from './permissions.ts'

test('every permission belongs to a role, and to one role only', () => {
  const given = Object.values(ROLE_PERMISSIONS).flat()
  assert.deepEqual([...given].sort(), Object.values(Permission).sort())
})

test('a name of a permission is thing:action, with :own for what is only for the owner', () => {
  for (const permission of Object.values(Permission)) assert.match(permission, /^[a-z]+:[a-z_]+(:own)?$/)
})

test('the operator alone hides a series', () => {
  const roles = Object.values(Role).filter((role) => ROLE_PERMISSIONS[role].includes(Permission.SeriesHide))
  assert.deepEqual(roles, [Role.Operator])
})
