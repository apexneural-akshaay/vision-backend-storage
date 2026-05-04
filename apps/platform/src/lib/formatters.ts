import { format, formatDistanceToNowStrict, differenceInSeconds } from 'date-fns'

export const formatRelative = (d: Date | string): string => {
  const date = typeof d === 'string' ? new Date(d) : d
  const sec = differenceInSeconds(new Date(), date)
  if (sec < 10) return 'just now'
  if (sec < 60) return `${sec}s ago`
  return formatDistanceToNowStrict(date, { addSuffix: true })
}

export const formatDateTime = (d: Date | string): string => {
  const date = typeof d === 'string' ? new Date(d) : d
  return format(date, 'dd MMM yyyy, hh:mm a')
}

export const formatShortDate = (d: Date | string): string => {
  const date = typeof d === 'string' ? new Date(d) : d
  return format(date, 'dd MMM yyyy')
}

export const formatTime = (d: Date | string): string => {
  const date = typeof d === 'string' ? new Date(d) : d
  return format(date, 'hh:mm a')
}

export const formatConfidence = (c: number): string =>
  `${Math.round(c * 100)}%`

export const pad = (n: number): string => n.toString().padStart(2, '0')
