import test from 'node:test'
import assert from 'node:assert/strict'
import { canTransition } from '../../shared/utils/transitions.ts'

test('эскалация требует причину', () => {
  assert.equal(canTransition('new','escalated',''), false)
  assert.equal(canTransition('new','escalated','Требуется помощь'), true)
})
test('недопустимый переход не разрешён', () => {
  assert.equal(canTransition('new','closed'), false)
  assert.equal(canTransition('in_progress','resolved'), true)
})
