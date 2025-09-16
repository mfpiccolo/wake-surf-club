# Wake Surf Club - Data Models & Types

## Core Data Models

### Friend Model
```typescript
interface Friend {
  id: string              // UUID for friend
  name: string            // Display name
  phoneE164: string       // E164 format: "+1234567890"
  active: boolean         // Whether to send invites
  createdAt: string       // ISO timestamp
}
```

**State Keys:**
- `friends:${phoneE164}` → Primary lookup by phone
- `friends:${friendId}` → Secondary lookup by ID

**Validation:**
- Phone must be valid E164 format
- Name is required and trimmed
- Active defaults to true

### Session Model
```typescript
interface Session {
  id: string              // UUID for session
  date: string            // YYYY-MM-DD format
  startTime: string       // "07:00" format
  endTime: string         // "09:00" format
  capacity: number        // Max attendees (default: 3)
  status: 'draft' | 'published' | 'closed'
  location: string | null // Meeting location
  createdAt: string       // ISO timestamp
}
```

**State Keys:**
- `sessions:${date}` → Primary lookup by date
- `sessions:${sessionId}` → Secondary lookup by ID

**Status Flow:**
- `draft` → Created but not bookable
- `published` → Available for booking
- `closed` → No longer accepting bookings

### Booking Model
```typescript
interface Booking {
  id: string              // UUID for booking
  sessionId: string       // Reference to session
  friendId: string        // Reference to friend
  phoneE164: string       // Friend's phone (for lookup)
  status: 'confirmed' | 'canceled' | 'waitlisted'
  createdAt: string       // ISO timestamp
  canceledAt?: string     // ISO timestamp if canceled
}
```

**State Keys:**
- `bookings:${sessionId}:${phoneE164}` → Primary lookup
- `bookings:${bookingId}` → Secondary lookup by ID

**Status Flow:**
- `confirmed` → Active booking
- `canceled` → Cancelled booking
- `waitlisted` → On waitlist (future feature)

### Config Model
```typescript
interface Config {
  id: 'global'            // Single global config
  inviteDay: string       // "MON" for Monday
  inviteHour: number      // 15 for 3pm
  reminderHour: number    // 5 for 5:30am
  timezone: string        // "America/Chicago"
  capacity: number        // Default session capacity
}
```

**State Key:**
- `config:global` → Single global configuration

## API Request/Response Types

### Booking API
```typescript
// Request
interface BookRequest {
  token: string           // JWT signed token
}

// Response
interface BookResponse {
  status: 'confirmed' | 'full' | 'waitlisted'
  roster: Array<{
    name: string
    phoneMasked: string   // "+1***-***-890"
  }>
}
```

### Cancellation API
```typescript
// Request
interface CancelRequest {
  token: string           // JWT signed token
}

// Response
interface CancelResponse {
  ok: boolean
}
```

### Admin Import API
```typescript
// Request
interface ImportFriendsRequest {
  friends: Array<{
    name: string
    phone: string         // Any format, will be normalized
  }>
}

// Response
interface ImportFriendsResponse {
  imported: number
  errors: Array<{
    name: string
    phone: string
    error: string
  }>
}
```

## JWT Token Claims

### Booking Token
```typescript
interface ClaimToken {
  sessionId: string       // Session being booked
  phoneE164: string       // Friend's phone
  exp: number            // Expiration timestamp
}
```

**Usage:**
- Generated when sending invite SMS
- 24-hour expiration
- Contains session and friend identification
- Signed with HOST_SIGNING_SECRET

### Host Token
```typescript
interface HostToken {
  type: 'host'           // Token type identifier
  exp: number            // Expiration timestamp
}
```

**Usage:**
- Admin authentication
- 7-day expiration
- Required for admin endpoints
- Signed with HOST_SIGNING_SECRET

## SMS Message Types

### Message Structure
```typescript
interface SmsMessage {
  to: string             // E164 phone number
  body: string           // Message content
  type: 'invite' | 'confirmation' | 'reminder' | 'promotion' | 'cancellation'
}
```

### Message Templates

#### Invite Message (Monday 3pm)
```
Tuesday Surf Club is on! 7–9am. Book your spot: {bookingLink}
```

#### Confirmation Message
```
You're in for Tue 7–9am. Add to calendar: {calendarLink}. Need to cancel? {cancelLink}
```

#### Morning Reminder (Tuesday 5:30am)
```
See you at 7:00! Roster: {rosterNames}. Meet at {location}.
```

#### Cancellation Message
```
Your booking for Tuesday 7–9am has been cancelled. Thanks for letting us know!
```

## State Management Patterns

### Key Naming Conventions
```
{entity}:{identifier}           → Primary lookup
{entity}:{secondaryId}          → Secondary lookup
{entity}:{compositeKey}         → Composite lookup
{temp}:{timestamp}              → Temporary data
{sms_sent|sms_failed}:{key}     → SMS tracking
```

### Data Relationships
```
Friend (1) ←→ (N) Booking (N) ←→ (1) Session
    ↓                              ↓
phoneE164                    date, capacity
    ↓                              ↓
SMS delivery                Session management
```

### Atomic Operations
```typescript
// Safe booking creation
const bookingKey = `${sessionId}:${phoneE164}`
const existing = await state.get('bookings', bookingKey)
if (!existing) {
  await state.set('bookings', bookingKey, booking)
  await state.set('bookings', bookingId, booking)
}
```

## Validation Schemas

### Zod Schemas
```typescript
// Friend validation
const FriendSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(100),
  phoneE164: z.string().regex(/^\+[1-9]\d{1,14}$/),
  active: z.boolean(),
  createdAt: z.string()
})

// Session validation
const SessionSchema = z.object({
  id: z.string(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
  capacity: z.number().min(1).max(10),
  status: z.enum(['draft', 'published', 'closed']),
  location: z.string().nullable(),
  createdAt: z.string()
})

// Booking validation
const BookingSchema = z.object({
  id: z.string(),
  sessionId: z.string(),
  friendId: z.string(),
  phoneE164: z.string().regex(/^\+[1-9]\d{1,14}$/),
  status: z.enum(['confirmed', 'canceled', 'waitlisted']),
  createdAt: z.string(),
  canceledAt: z.string().optional()
})
```

## Utility Functions

### Phone Number Handling
```typescript
// Normalize phone to E164
function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  if (digits.length === 10) return `+1${digits}`
  if (digits.length === 11 && digits.startsWith('1')) return `+${digits}`
  return phone.startsWith('+') ? phone : `+1${digits}`
}

// Validate E164 format
function isValidPhoneE164(phone: string): boolean {
  return /^\+[1-9]\d{1,14}$/.test(phone)
}

// Mask phone for display
function maskPhone(phoneE164: string): string {
  return phoneE164.replace(/(\+\d{1,3})\d{3}(\d{3})\d{4}/, '$1***-***-$2')
}
```

### Date Handling
```typescript
// Get next Tuesday date
function getNextTuesday(): string {
  const now = new Date()
  const nextTue = nextTuesday(now)
  return format(nextTue, 'yyyy-MM-dd')
}

// Format date for display
function formatSessionDate(dateStr: string): string {
  return format(parseISO(dateStr), 'EEEE, MMMM d, yyyy')
}
```

### JWT Token Management
```typescript
// Create signed booking token
function createSignedToken(sessionId: string, phoneE164: string, secret: string): string {
  return jwt.sign(
    { sessionId, phoneE164, exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) },
    secret
  )
}

// Verify signed token
function verifySignedToken(token: string, secret: string): ClaimToken {
  return jwt.verify(token, secret) as ClaimToken
}
```

## Data Flow Examples

### Booking Creation Flow
```
1. Friend clicks SMS link → /book?token=jwt
2. Token verified → extract sessionId, phoneE164
3. Check session exists and is published
4. Check friend exists (create if needed)
5. Check existing booking
6. Check capacity
7. Create booking with atomic key
8. Emit booking.created event
9. Return roster and status
```

### SMS Delivery Flow
```
1. Event emitted → sms.send
2. Check deduplication key
3. Initialize Twilio client
4. Send SMS with retry logic
5. Store success/failure state
6. Log delivery status
```

### Session Creation Flow
```
1. Cron triggers → Friday 12pm
2. Calculate next Tuesday date
3. Check if session exists
4. Create new session if needed
5. Store with date and ID keys
6. Emit session.created event
```

This data model provides a robust foundation for the wake surf club system with clear relationships, validation, and atomic operations.
