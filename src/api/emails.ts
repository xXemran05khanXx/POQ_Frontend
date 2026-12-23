export interface Email {
  _id: string
  message_id: string
  subject?: string | null
  sender_name?: string | null
  sender_email?: string | null
  received_time?: string | null
  body?: string | null
  attachments?: { attachment_id: string; filename: string; size?: number | null }[] | null
}

export const attachmentUrl = (emailId: string, attachmentId: string) =>
  `/api/v1/emails/${encodeURIComponent(emailId)}/attachments/${encodeURIComponent(attachmentId)}`

const PAGE_SIZE = 100 // the backend's maximum

/** shortcut: scans the email list, since the API cannot look up by message_id; add a by-message endpoint when mail grows. */
export async function fetchEmailByMessage(messageId: string, signal?: AbortSignal): Promise<Email | null> {
  for (let skip = 0; ; skip += PAGE_SIZE) {
    const response = await fetch(`/api/v1/emails/?skip=${skip}&limit=${PAGE_SIZE}`, { signal })
    if (!response.ok) throw new Error(`Server returned ${response.status}`)
    const page: unknown = await response.json()
    if (!Array.isArray(page)) throw new Error('Expected a list of emails')
    const found = (page as Email[]).find((email) => email.message_id === messageId)
    if (found || page.length < PAGE_SIZE) return found ?? null
  }
}
