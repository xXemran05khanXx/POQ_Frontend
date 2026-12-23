import { useEffect, useRef, useState } from 'react'
import { attachmentUrl, fetchEmailByMessage, type Email } from '../api/emails.ts'
import { formatLocal, parsedAt, type Order } from './orderColumns.ts'
import OrderDetail from './OrderDetail.tsx'
import { orDash } from './Missing.tsx'
import Icon from './Icon.tsx'
import MailBody from './MailBody.tsx'

const TABS = [
  ['order', 'Order details & Purchase orders'],
  ['email', 'Email & attachment'],
] as const

// received_time is stored as the mailbox's clock time, so show it without converting zones.
const mailTime = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' })
const formatMailTime = (value?: string | null) => {
  const time = value ? Date.parse(/(Z|[+-]\d\d:?\d\d)$/.test(value) ? value : `${value}Z`) : NaN
  return Number.isNaN(time) ? null : mailTime.format(time)
}
const formatSize = (bytes?: number | null) => (bytes == null ? '' : `${Math.max(1, Math.round(bytes / 1024))} KB`)

const Facts = ({ rows }: { rows: [string, string | null | undefined][] }) => (
  <dl className="facts">
    {rows.map(([label, value]) => (
      <div key={label}>
        <dt>{label}</dt>
        <dd>{orDash(value)}</dd>
      </div>
    ))}
  </dl>
)

function EmailTab({ messageId }: { messageId?: string | null }) {
  const [email, setEmail] = useState<Email | null>()
  const [error, setError] = useState<string>()

  useEffect(() => {
    if (!messageId) return setEmail(null)
    const controller = new AbortController()
    fetchEmailByMessage(messageId, controller.signal)
      .then(setEmail)
      .catch((err) => {
        if (!controller.signal.aborted) setError(err.message)
      })
    return () => controller.abort()
  }, [messageId])

  if (error) return <p role="alert">Could not load the email: {error}</p>
  if (email === undefined) return <p role="status">Loading email…</p>
  if (!email) return <p>No email found for this order.</p>

  const sender = [email.sender_name, email.sender_email && `<${email.sender_email}>`].filter(Boolean).join(' ')
  return (
    <>
      <Facts rows={[['From', sender], ['Subject', email.subject], ['Received', formatMailTime(email.received_time)]]} />
      <MailBody body={email.body} />
      <h3>Attachments</h3>
      {email.attachments?.length ? (
        <ul className="files">
          {email.attachments.map((file) => (
            <li key={file.attachment_id}>
              <Icon name="mail" />
              <a href={attachmentUrl(email._id, file.attachment_id)} download={file.filename} aria-label={`Download ${file.filename}`}>{file.filename}</a>
              <small>{formatSize(file.size)}</small>
            </li>
          ))}
        </ul>
      ) : (
        <p>No attachments.</p>
      )}
    </>
  )
}

export default function OrderDialog({ order, onClose }: { order: Order; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [tab, setTab] = useState<(typeof TABS)[number][0]>('order')

  useEffect(() => {
    dialog.current?.showModal()
  }, [])

  return (
    <dialog ref={dialog} className="order-dialog" aria-label={`Order details for ${order.ticket_id}`} onClose={onClose}>
      <h2>{order.ticket_id}</h2>
      <div className="tabs" role="group" aria-label="Details">
        {TABS.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>

      {tab === 'order' ? (
        <>
          <Facts rows={[
            ['Type', order.order_type],
            ['Order number', order.order_id],
            ['Customer', order.order_type === 'MTS' ? 'Bulk stock' : order.customer_name],
            ['Phone', order.customer_phone],
            ['Address', order.customer_address],
            ['Parsed', parsedAt(order) == null ? null : formatLocal(parsedAt(order))],
          ]} />
          <h3>Purchase orders</h3>
          <OrderDetail order={order} />
        </>
      ) : (
        <EmailTab messageId={order.message_id} />
      )}

      <form method="dialog" className="order-actions">
        <button>Close</button>
      </form>
    </dialog>
  )
}
