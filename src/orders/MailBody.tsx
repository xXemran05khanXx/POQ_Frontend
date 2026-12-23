import { parseMail, type Part } from './mailFormat.ts'

// Everything is rendered as text or an http(s) link, so email content cannot inject markup.
const Line = ({ parts }: { parts: Part[] }) =>
  parts.map((part, index) => {
    if (typeof part === 'string') return part
    const { host } = new URL(part.url, window.location.origin)
    return (
      <a key={index} href={part.url} target="_blank" rel="noopener noreferrer" title={part.url}>
        Open link ({host})
      </a>
    )
  })

export default function MailBody({ body }: { body?: string | null }) {
  const { header, blocks } = parseMail(body ?? '')
  if (!header.length && !blocks.length) return <p>This email has no text.</p>

  return (
    <div className="mail-body">
      {header.length > 0 && (
        <dl className="mail-header">
          {header.map(([label, value], index) => (
            <div key={index}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {blocks.map((block, index) =>
        block.type === 'list' ? (
          <ul key={index}>
            {block.items.map((item, i) => <li key={i}><Line parts={item} /></li>)}
          </ul>
        ) : (
          <p key={index}><Line parts={block.parts} /></p>
        ),
      )}
    </div>
  )
}
