import { DASH } from './orderColumns.ts'

export const Missing = ({ label = 'not available' }: { label?: string }) => (
  <span role="img" aria-label={label} title={label}>{DASH}</span>
)

export const orDash = (text?: string | null) => (!text || text === DASH ? <Missing /> : text)
