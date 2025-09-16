import jwt from 'jsonwebtoken'
import { format, nextTuesday, zonedTimeToUtc } from 'date-fns'
import { ClaimToken } from './models'

// JWT utilities
export function createSignedToken(
  sessionId: string, 
  phoneE164: string, 
  secret: string,
  expiresIn: string = '24h'
): string {
  const payload: ClaimToken = {
    sessionId,
    phoneE164,
    exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24 hours
  }
  
  return jwt.sign(payload, secret, { expiresIn })
}

export function verifySignedToken(token: string, secret: string): ClaimToken {
  try {
    const decoded = jwt.verify(token, secret) as ClaimToken
    return decoded
  } catch (error) {
    throw new Error('Invalid or expired token')
  }
}

export function createHostToken(secret: string, expiresIn: string = '7d'): string {
  return jwt.sign({ type: 'host' }, secret, { expiresIn })
}

export function verifyHostToken(token: string, secret: string): boolean {
  try {
    const decoded = jwt.verify(token, secret) as any
    return decoded.type === 'host'
  } catch (error) {
    return false
  }
}

// Date utilities
export function getNextTuesday(timezone: string = 'America/Chicago'): string {
  const now = new Date()
  const nextTue = nextTuesday(now)
  return format(nextTue, 'yyyy-MM-dd')
}

export function getNextTuesdayDateTime(timezone: string = 'America/Chicago'): Date {
  const now = new Date()
  const nextTue = nextTuesday(now)
  // Set to 7:00 AM in the specified timezone
  const dateStr = format(nextTue, 'yyyy-MM-dd')
  const timeStr = '07:00'
  const dateTimeStr = `${dateStr}T${timeStr}:00`
  
  return zonedTimeToUtc(dateTimeStr, timezone)
}

export function formatPhoneForDisplay(phoneE164: string): string {
  // Convert +1234567890 to +1 (234) 567-890
  const cleaned = phoneE164.replace(/\D/g, '')
  if (cleaned.length === 11 && cleaned.startsWith('1')) {
    const number = cleaned.slice(1)
    return `+1 (${number.slice(0, 3)}) ${number.slice(3, 6)}-${number.slice(6)}`
  }
  return phoneE164
}

export function maskPhone(phoneE164: string): string {
  // Convert +1234567890 to +1***-***-890
  const cleaned = phoneE164.replace(/\D/g, '')
  if (cleaned.length === 11 && cleaned.startsWith('1')) {
    const number = cleaned.slice(1)
    return `+1***-***-${number.slice(6)}`
  }
  return phoneE164
}

// Validation utilities
export function isValidPhoneE164(phone: string): boolean {
  // Basic E164 format validation
  return /^\+[1-9]\d{1,14}$/.test(phone)
}

export function normalizePhone(phone: string): string {
  // Remove all non-digits
  const digits = phone.replace(/\D/g, '')
  
  // If it's 10 digits, assume US and add +1
  if (digits.length === 10) {
    return `+1${digits}`
  }
  
  // If it's 11 digits and starts with 1, add +
  if (digits.length === 11 && digits.startsWith('1')) {
    return `+${digits}`
  }
  
  // If it already has +, return as is
  if (phone.startsWith('+')) {
    return phone
  }
  
  // Otherwise, assume it needs +1
  return `+1${digits}`
}

// Timezone utilities
export function getCurrentTimeInTimezone(timezone: string = 'America/Chicago'): Date {
  // Simple timezone handling - in production you'd want proper timezone library
  const now = new Date()
  const offset = timezone === 'America/Chicago' ? -6 : 0 // CST is UTC-6
  return new Date(now.getTime() + (offset * 60 * 60 * 1000))
}

export function isTimeInRange(
  currentTime: Date, 
  targetHour: number, 
  targetMinute: number = 0,
  timezone: string = 'America/Chicago'
): boolean {
  const zonedTime = getCurrentTimeInTimezone(timezone)
  const currentHour = zonedTime.getHours()
  const currentMin = zonedTime.getMinutes()
  
  return currentHour === targetHour && currentMin >= targetMinute && currentMin < targetMinute + 5
}
