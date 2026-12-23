import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fetchEmailByMessage } from './emails.ts'

test('finds an email on a later page, or returns null', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url: string) =>
    Response.json(url.includes('skip=0') ? Array(100).fill({ message_id: 'other' }) : [{ message_id: 'wanted' }]))
  assert.equal((await fetchEmailByMessage('wanted'))?.message_id, 'wanted')
  assert.equal(await fetchEmailByMessage('missing'), null)
})
