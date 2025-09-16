# Wake Surf Club - API Reference

## Base URL
- **Development**: `http://localhost:8000`
- **Production**: `https://your-motia-app.motia.dev`

## Authentication

### Public Endpoints
No authentication required for public booking endpoints.

### Admin Endpoints
Require Bearer token in Authorization header:
```
Authorization: Bearer <admin_token>
```

Admin tokens are generated using the host signing secret and have a 7-day expiration.

## Public Endpoints

### Book Session
Book a surf session from a signed link.

**Endpoint:** `POST /api/book`

**Request Body:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response (200 - Success):**
```json
{
  "status": "confirmed",
  "roster": [
    {
      "name": "Alice Johnson",
      "phoneMasked": "+1***-***-4567"
    },
    {
      "name": "Bob Smith", 
      "phoneMasked": "+1***-***-6543"
    }
  ]
}
```

**Response (409 - Session Full):**
```json
{
  "status": "full",
  "roster": [
    {
      "name": "Alice Johnson",
      "phoneMasked": "+1***-***-4567"
    },
    {
      "name": "Bob Smith",
      "phoneMasked": "+1***-***-6543"
    },
    {
      "name": "Carol Davis",
      "phoneMasked": "+1***-***-5555"
    }
  ]
}
```

**Error Responses:**
- `400` - Invalid request or session not found
- `401` - Invalid or expired token
- `409` - Session full or already booked
- `500` - Internal server error

### Cancel Booking
Cancel a booking from a signed link.

**Endpoint:** `POST /api/cancel`

**Request Body:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response (200 - Success):**
```json
{
  "ok": true
}
```

**Error Responses:**
- `400` - Invalid request or booking not found
- `401` - Invalid or expired token
- `500` - Internal server error

### Get Next Session
Get information about the next Tuesday session.

**Endpoint:** `GET /api/session/next`

**Response (200 - Success):**
```json
{
  "session": {
    "id": "session-uuid",
    "date": "2024-01-16",
    "startTime": "07:00",
    "endTime": "09:00",
    "capacity": 3,
    "status": "published",
    "location": "Lake Austin",
    "createdAt": "2024-01-12T12:00:00.000Z"
  },
  "bookings": [
    {
      "id": "booking-uuid",
      "friendName": "Alice Johnson",
      "phoneMasked": "+1***-***-4567",
      "status": "confirmed",
      "createdAt": "2024-01-12T15:30:00.000Z"
    }
  ]
}
```

**Response (404 - No Session):**
```json
{
  "error": "No upcoming session found"
}
```

### Download Calendar
Download ICS calendar file for a session.

**Endpoint:** `GET /api/calendar/download`

**Query Parameters:**
- `token` (required) - JWT token for the session

**Response (200 - Success):**
```
Content-Type: text/calendar
Content-Disposition: attachment; filename="wake-surf-session.ics"

BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Wake Surf Club//Session//EN
BEGIN:VEVENT
UID:session-uuid@wakesurfclub.com
DTSTART:20240116T070000Z
DTEND:20240116T090000Z
SUMMARY:Tuesday Wake Surf Club
DESCRIPTION:Join us for an epic morning on the water!
LOCATION:Lake Austin
END:VEVENT
END:VCALENDAR
```

**Error Responses:**
- `400` - Invalid token
- `401` - Invalid or expired token
- `404` - Session not found

## Admin Endpoints

### Import Friends
Import a list of friends for the surf club.

**Endpoint:** `POST /admin/friends/import`

**Headers:**
```
Authorization: Bearer <admin_token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "friends": [
    {
      "name": "Alice Johnson",
      "phone": "+15551234567"
    },
    {
      "name": "Bob Smith",
      "phone": "(555) 987-6543"
    }
  ]
}
```

**Response (200 - Success):**
```json
{
  "imported": 2,
  "errors": []
}
```

**Response (200 - Partial Success):**
```json
{
  "imported": 1,
  "errors": [
    {
      "name": "Bob Smith",
      "phone": "invalid-phone",
      "error": "Invalid phone number format"
    }
  ]
}
```

**Error Responses:**
- `401` - Invalid admin token
- `500` - Internal server error

### Get Friends List
Get list of all friends.

**Endpoint:** `GET /admin/friends`

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Response (200 - Success):**
```json
{
  "friends": [
    {
      "id": "friend-uuid",
      "name": "Alice Johnson",
      "phone": "+15551234567",
      "phoneE164": "+15551234567",
      "active": true,
      "createdAt": "2024-01-12T12:00:00.000Z"
    }
  ]
}
```

### Delete Friend
Delete a friend from the club.

**Endpoint:** `DELETE /admin/friends/{friendId}`

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Response (200 - Success):**
```json
{
  "ok": true
}
```

**Error Responses:**
- `401` - Invalid admin token
- `404` - Friend not found
- `500` - Internal server error

### Get Admin Session Info
Get detailed session information for admin.

**Endpoint:** `GET /admin/session/next`

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Response (200 - Success):**
```json
{
  "session": {
    "id": "session-uuid",
    "date": "2024-01-16",
    "startTime": "07:00",
    "endTime": "09:00",
    "capacity": 3,
    "status": "published",
    "location": "Lake Austin",
    "createdAt": "2024-01-12T12:00:00.000Z"
  },
  "bookings": [
    {
      "id": "booking-uuid",
      "friendName": "Alice Johnson",
      "phoneMasked": "+1***-***-4567",
      "status": "confirmed",
      "createdAt": "2024-01-12T15:30:00.000Z"
    }
  ]
}
```

### Send Manual Invites
Trigger manual invite blast to all active friends.

**Endpoint:** `POST /admin/send-invites`

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Response (200 - Success):**
```json
{
  "sent": 5,
  "message": "Invites sent successfully"
}
```

**Error Responses:**
- `401` - Invalid admin token
- `400` - No active session found
- `500` - Internal server error

### Seed Demo Data
Seed the system with demo data for testing.

**Endpoint:** `POST /admin/seed-demo`

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Response (200 - Success):**
```json
{
  "friendsCreated": 5,
  "sessionCreated": true,
  "message": "Demo data seeded successfully"
}
```

**Error Responses:**
- `401` - Invalid admin token
- `500` - Internal server error

## JWT Token Structure

### Booking Token
```json
{
  "sessionId": "session-uuid",
  "phoneE164": "+15551234567",
  "exp": 1705123456
}
```

### Admin Token
```json
{
  "type": "host",
  "exp": 1705123456
}
```

## Error Response Format

All error responses follow this format:
```json
{
  "error": "Human-readable error message",
  "code": "ERROR_CODE",
  "details": {
    "field": "Additional error details"
  }
}
```

## Rate Limiting

- **Public endpoints**: 100 requests per minute per IP
- **Admin endpoints**: 1000 requests per minute per token
- **SMS endpoints**: 10 requests per minute per phone number

## Webhooks

### SMS Delivery Status
The system can optionally send webhooks for SMS delivery status:

**Endpoint:** `POST /webhooks/sms-status`

**Request Body:**
```json
{
  "MessageSid": "SM1234567890abcdef",
  "MessageStatus": "delivered",
  "To": "+15551234567",
  "From": "+15559876543",
  "Timestamp": "2024-01-12T15:30:00.000Z"
}
```

## Testing

### Test Data
Use the seed script to generate test data:
```bash
pnpm seed
```

### Test Tokens
The seed script generates test booking links and admin tokens for development.

### SMS Testing
For SMS testing, use Twilio sandbox numbers:
- Format: `+1XXXXXXXXXX`
- Configure in Twilio console
- Update `TWILIO_FROM_NUMBER` in environment

## SDK Examples

### JavaScript/TypeScript
```typescript
// Book a session
const response = await fetch('/api/book', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ token: bookingToken })
})

const result = await response.json()
if (result.status === 'confirmed') {
  console.log('Booking confirmed!')
}
```

### cURL
```bash
# Book a session
curl -X POST http://localhost:8000/api/book \
  -H "Content-Type: application/json" \
  -d '{"token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."}'

# Get session info
curl http://localhost:8000/api/session/next

# Import friends (admin)
curl -X POST http://localhost:8000/admin/friends/import \
  -H "Authorization: Bearer <admin_token>" \
  -H "Content-Type: application/json" \
  -d '{"friends":[{"name":"Alice","phone":"+15551234567"}]}'
```

This API reference provides comprehensive documentation for all endpoints in the wake surf club system.
