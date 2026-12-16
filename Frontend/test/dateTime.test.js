import test from 'node:test'
import assert from 'node:assert/strict'
import { formatTime } from '../src/utils/dateTime.js'

test('ISO timestamps are displayed as local times instead of string prefixes', () => {
  assert.match(formatTime('2026-10-14T15:30:00Z'), /\d{1,2}:30/)
  assert.doesNotMatch(formatTime('2026-10-14T15:30:00Z'), /^2026-/)
})
