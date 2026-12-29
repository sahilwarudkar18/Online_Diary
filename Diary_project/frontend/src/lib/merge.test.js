// Run with: npm test
import assert from 'node:assert/strict'
import test from 'node:test'
import { merge } from './merge.js'

const note = (text, m) => ({ text, m })

test('an entry I do not have is taken', () => {
  assert.deepEqual(merge('i', undefined, { t: 'new', m: 5 }, undefined), { t: 'new', m: 5 })
})

test('for a task the newest copy wins', () => {
  const older = { t: 'older', m: 5 }
  const newer = { t: 'newer', m: 9 }
  assert.equal(merge('i', older, newer, 3), newer)
  assert.equal(merge('i', newer, older, 3), newer)
})

test('a note changed only on the other device is replaced', () => {
  const theirs = note('changed', 9)
  assert.equal(merge('n', note('before', 5), theirs, 5), theirs)
})

test('a note changed on both devices is joined', () => {
  const result = merge('n', note('laptop', 8), note('phone', 9), 5)
  assert.equal(result.text, 'laptop\n\nFrom my other device:\nphone')
  assert.equal(result.m, 10)
})

test('text I removed does not come back when the server only has the old copy', () => {
  const mine = note('one', 8)
  assert.equal(merge('n', mine, note('one two', 5), 5), mine)
})

test('when one note contains the other, nothing is repeated', () => {
  assert.equal(merge('n', note('one two', 8), note('one', 9), undefined).text, 'one two')
})
