import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseMail } from './mailFormat.ts'

test('splits the forwarded header, paragraphs, bullets and links', () => {
  const { header, blocks } = parseMail(' \r\n\r\nFrom: a@b.com <mailto:a@b.com> \r\nSubject: Order\r\n\r\nHello,\r\n\r\n*\t1 X Ring\r\n\r\nSee order <https://example.com/x> now\r\n\r\n <https://x.awstrack.me/I0/abc> \r\n')
  assert.deepEqual(header, [['From', 'a@b.com'], ['Subject', 'Order']])
  assert.deepEqual(blocks, [
    { type: 'text', parts: ['Hello,'] },
    { type: 'list', items: [['1 X Ring']] },
    { type: 'text', parts: ['See order ', { url: 'https://example.com/x' }, ' now'] },
  ])
})

test('never turns a script address into a link', () => {
  const { blocks } = parseMail('click <javascript:alert(1)>')
  assert.deepEqual(blocks, [{ type: 'text', parts: ['click <javascript:alert(1)>'] }])
})
