export type Part = string | { url: string }
export type Block = { type: 'text'; parts: Part[] } | { type: 'list'; items: Part[][] }

const HEADER = /^(From|Sent|Date|To|Cc|Subject):\s*(.*)$/
const BULLET = /^\s*[*•]\s+/

/** Plain-text mail writes links as "label <url>". */
function toParts(text: string): Part[] {
  return text
    .replace(/\s*<mailto:[^>]*>/g, '') // repeats the address just before it
    .replace(/<https?:\/\/[^>]*awstrack\.me\/I0\/[^>]*>/g, '') // invisible open-tracking pixel
    .split(/<(https?:\/\/[^>\s]+)>/)
    .map((piece, index) => (index % 2 ? { url: piece } : piece))
    .filter((part) => part !== '')
}

export function parseMail(body: string): { header: [string, string][]; blocks: Block[] } {
  const lines = body.replace(/\r\n?/g, '\n').split('\n').map((line) => line.trimEnd())
  let start = lines.findIndex((line) => line.trim() !== '')
  if (start < 0) return { header: [], blocks: [] }

  // The quoted header of a forwarded message.
  const header: [string, string][] = []
  if (lines[start].startsWith('From:')) {
    let match: RegExpExecArray | null
    while (start < lines.length && (match = HEADER.exec(lines[start]))) {
      header.push([match[1], match[2].replace(/\s*<mailto:[^>]*>/g, '')])
      start++
    }
  }

  const blocks: Block[] = []
  for (const chunk of lines.slice(start).join('\n').split(/\n\s*\n/)) {
    const rows = chunk.split('\n').filter((row) => row.trim())
    if (!rows.length) continue
    if (rows.every((row) => BULLET.test(row))) {
      blocks.push({ type: 'list', items: rows.map((row) => toParts(row.replace(BULLET, ''))) })
      continue
    }
    const parts = toParts(rows.join('\n').trim())
    if (parts.some((part) => typeof part !== 'string' || part.trim())) blocks.push({ type: 'text', parts })
  }
  return { header, blocks }
}
