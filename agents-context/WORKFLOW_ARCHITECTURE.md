# Wake Surf Club - Workflow Architecture

## Event-Driven Architecture Overview

The Wake Surf Club uses Motia's event-driven architecture where **Steps** communicate through **Topics** and **Events**. This creates a loosely coupled, scalable system that's easy to extend and maintain.

## Core Workflow Steps

### 1. Session Management
```
03-seed-next-session.step.ts (Cron: Friday 12:00pm)
├── Emits: session.created, session.exists
└── Creates: Next Tuesday session with capacity=3

21-admin-create-session.step.ts (API Endpoint)
├── Method: POST /admin/session/create
├── Emits: session.created
└── Creates: Manual session creation for admin
```

### 2. Invitation System
```
06-send-invite-blast.step.ts (Cron: Monday 3:00pm)
├── Subscribes: (triggered by cron)
├── Emits: sms.send
└── Sends: SMS invites to all active friends

11-admin-send-invites.step.ts (API Endpoint)
├── Method: POST /admin/invite/send
├── Emits: sms.send
└── Sends: Manual invite blast for admin
```

### 3. SMS Processing
```
01-send-sms.step.ts (Event Handler)
├── Subscribes: sms.send
├── Emits: (none)
└── Handles: Twilio SMS delivery with retry logic
```

### 4. Booking Flow
```
04-book-from-link.step.ts (API Endpoint)
├── Method: POST /api/book
├── Emits: booking.created
└── Processes: Signed link bookings

23-direct-booking.step.ts (API Endpoint)
├── Method: POST /api/book/direct
├── Emits: booking.created
└── Processes: Direct bookings (admin/frontend)
```

### 5. Confirmation Flow
```
08-booking-confirmation.step.ts (Event Handler)
├── Subscribes: booking.created
├── Emits: sms.send, ics.generate
└── Sends: Confirmation SMS + calendar invite
```

### 6. Morning Reminders
```
07-send-morning-reminder.step.ts (Cron: Tuesday 5:30am)
├── Subscribes: (triggered by cron)
├── Emits: sms.send
└── Sends: Roster and location reminders
```

## Event Topics & Data Flow

### Primary Topics
- `sms.send` → Triggers SMS delivery
- `booking.created` → Triggers confirmation flow
- `session.created` → Session lifecycle events
- `friends.imported` → Friend management events

### Event Data Structures
```typescript
// SMS Send Event
{
  to: string,           // E164 phone number
  body: string,         // Message content
  type: 'invite' | 'confirmation' | 'reminder' | 'cancellation',
  dedupeKey?: string    // Prevents duplicates
}

// Booking Created Event
{
  bookingId: string,
  sessionId: string,
  friendId: string,
  friendName: string,
  phoneE164: string,
  status: 'confirmed' | 'waitlisted',
  roster: Array<{name: string, phoneMasked: string}>
}
```

## State Management Patterns

### Hierarchical Key Structure
```
friends:${phoneE164}           → Friend data
friends:${friendId}            → Friend lookup by ID
sessions:${date}               → Session by date (YYYY-MM-DD)
sessions:${sessionId}          → Session by ID
bookings:${sessionId}:${phone} → Booking lookup
bookings:${bookingId}          → Booking by ID
sms_sent_${dedupeKey}          → SMS deduplication
```

### State Operations
- **Atomic Updates**: Use composite keys for safe concurrent operations
- **TTL Cleanup**: Automatic cleanup of temporary data
- **Batch Operations**: Efficient bulk data retrieval
- **Error Recovery**: Failed operations stored for retry

## API Endpoints

### Public Endpoints
```
POST /api/book
├── Body: { token: string }
├── Response: { status: 'confirmed'|'full', roster: Array }
└── Flow: booking.created → sms.send

POST /api/cancel  
├── Body: { token: string }
├── Response: { ok: boolean }
└── Flow: booking.canceled → sms.send

GET /api/session/next
├── Response: { session: Session, bookings: Array }
└── Flow: Direct state lookup

GET /api/calendar/download
├── Query: { token: string }
├── Response: ICS file
└── Flow: Direct ICS generation
```

### Admin Endpoints (Bearer Token Required)
```
POST /admin/friends/import
├── Body: { friends: Array<{name, phone}> }
├── Response: { imported: number, errors: Array }
└── Flow: friends.imported

GET /admin/session/next
├── Response: { session: Session, bookings: Array }
└── Flow: Direct state lookup

POST /admin/invite/send
├── Response: { sent: number }
└── Flow: sms.send (manual trigger)
```

## Cron Job Schedule

### Weekly Automation
```bash
# Friday 12:00pm - Create next week's session
0 12 * * FRI → SeedNextTuesdaySession

# Monday 3:00pm - Send invites to all friends  
0 15 * * MON → SendInviteBlast

# Tuesday 5:30am - Send morning reminders
30 5 * * TUE → SendMorningReminder
```

### Timezone Handling
- **Default**: America/Chicago (CST/CDT)
- **Configurable**: Via TIMEZONE environment variable
- **Date Calculations**: All dates stored as YYYY-MM-DD strings
- **Time Operations**: Use date-fns for timezone-aware operations

## Error Handling & Resilience

### SMS Delivery
- **Retry Logic**: 3 attempts with exponential backoff
- **Deduplication**: Prevents duplicate messages
- **Failure Storage**: Failed messages stored for manual retry
- **Rate Limiting**: Respects Twilio rate limits

### Booking Operations
- **Capacity Checks**: Atomic capacity validation
- **Duplicate Prevention**: Check existing bookings
- **Token Validation**: JWT signature and expiry validation
- **Error Responses**: Structured error messages

### State Consistency
- **Atomic Operations**: Use composite keys for consistency
- **Transaction-like**: Multiple state updates in single operation
- **Cleanup**: Automatic TTL-based cleanup
- **Recovery**: Failed operations logged for debugging

## Extension Points

### Adding New Features
1. **New Step**: Create step file with config and handler
2. **Event Subscription**: Subscribe to relevant topics
3. **Event Emission**: Emit events for downstream processing
4. **State Schema**: Define new state keys and data structures
5. **API Endpoints**: Add new endpoints as needed

### Common Patterns
```typescript
// Event Step Pattern
export const config: EventConfig = {
  type: 'event',
  name: 'StepName',
  subscribes: ['input.topic'],
  emits: ['output.topic'],
  input: z.object({...}),
  flows: ['wake-surf-club']
}

// API Step Pattern  
export const config: ApiRouteConfig = {
  type: 'api',
  name: 'ApiName',
  method: 'POST',
  path: '/api/endpoint',
  bodySchema: z.object({...}),
  responseSchema: { 200: z.object({...}) },
  emits: ['event.topic'],
  flows: ['wake-surf-club']
}

// Cron Step Pattern
export const config: CronConfig = {
  type: 'cron',
  name: 'CronName',
  cron: '0 12 * * FRI',
  emits: ['event.topic'],
  flows: ['wake-surf-club']
}
```

## Monitoring & Observability

### Structured Logging
- **JSON Format**: All logs in structured JSON
- **Trace ID**: Request tracing across steps
- **Context**: Rich context in all log entries
- **Error Tracking**: Comprehensive error logging

### Health Monitoring
- **Step Health**: Individual step status monitoring
- **State Health**: State storage health checks
- **External Services**: Twilio API health monitoring
- **Performance**: Response time and throughput metrics

### Debugging Tools
- **Motia Workbench**: Visual step execution and state inspection
- **Trace ID**: End-to-end request tracing
- **State Inspection**: Direct state data access
- **Event History**: Event emission and subscription history

This architecture provides a robust, scalable foundation for the wake surf club management system with clear separation of concerns and easy extensibility.
