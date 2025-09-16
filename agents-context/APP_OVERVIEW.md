# Tuesday Wake Surf Club - Application Overview

## What This App Does

The Tuesday Wake Surf Club is a **complete wake surfing club management system** that automates the entire booking and communication workflow for weekly Tuesday morning surf sessions. It's built with **Motia** (backend) and **React** (frontend).

### Core Purpose
- **Automated SMS Invitations**: Send booking links to friends every Monday at 3pm
- **One-Click Booking**: Friends tap SMS links to book spots instantly  
- **Calendar Integration**: Automatic ICS calendar invite generation
- **Morning Reminders**: Tuesday 5:30am reminders with roster and location
- **Capacity Management**: Hard limit of 3 spots (plus host)
- **Cancellation Handling**: 12-hour cancellation window with SMS notifications

## Key Features

### 🏄‍♂️ User Experience
- **Calendar-Based Interface**: Visual calendar for session browsing and booking
- **Modal Interactions**: Detailed session information in modal dialogs
- **Mobile-First Design**: Optimized for phone booking
- **Signed Links**: Secure, token-based authentication
- **Real-time Status**: Live availability and roster updates
- **Error Handling**: Clear feedback for all scenarios

### 🔧 Admin Features
- **Calendar Management**: Visual session management with calendar interface
- **Session Creation**: Create sessions by clicking on calendar dates
- **Session Editing**: Edit session details through modal dialogs
- **Booking Management**: Cancel bookings directly from calendar
- **Friend Management**: Import friends with name and phone number
- **Manual Invite Triggers**: Send invites on-demand
- **Real-time Updates**: Live roster and booking status

### 📱 SMS Integration
- **Twilio Integration**: Reliable SMS delivery with retry logic
- **Message Templates**: Predefined templates for different scenarios
- **Deduplication**: Prevents duplicate messages
- **Error Handling**: Failed messages stored for manual retry

## Weekly Workflow

### Automated Schedule
1. **Friday 12:00pm**: `SeedNextTuesdaySession` creates next week's session
2. **Monday 3:00pm**: `SendInviteBlast` texts all active friends with booking links
3. **Tuesday 5:30am**: `SendMorningReminder` texts confirmed attendees with roster and location

### Booking Flow
1. Friend receives SMS with signed booking link
2. Taps link → lands on `/book?token=...` page
3. Clicks "Book My Spot" → `BookFromSignedLink` step processes
4. If successful → confirmation SMS + calendar invite
5. If full → "Session Full" message

### Cancellation Flow
1. Friend receives confirmation SMS with cancellation link
2. Taps cancellation link → lands on `/cancel?token=...` page
3. Clicks "Cancel My Spot" → `CancelFromSignedLink` step processes
4. Booking marked as canceled, roster updated

## Tech Stack

### Backend (Motia)
- **Event-Driven Architecture**: Steps communicate via topics
- **Multi-Language Support**: TypeScript for APIs, Python for ML, Ruby for jobs
- **Real-time State**: Persistent data with automatic cleanup
- **Scheduled Tasks**: Cron jobs for invites and reminders
- **SMS Integration**: Twilio with retry logic and deduplication

### Frontend (React + Vite)
- **Modern React**: Hooks, TypeScript, responsive design
- **Vite Build**: Fast development and optimized production builds
- **React Router**: Client-side routing for different pages
- **Mobile-First**: Responsive design optimized for phones

## Data Models

### Core Entities
- **Friend**: User with name, phone, and active status
- **Session**: Tuesday session with date, time, capacity, and status
- **Booking**: Friend's booking for a specific session
- **Config**: Global settings for timing and capacity

### State Management
- **Hierarchical Keys**: `friends:${phone}`, `sessions:${date}`, `bookings:${sessionId}:${phone}`
- **Automatic Cleanup**: TTL-based cleanup for temporary data
- **Atomic Operations**: Safe concurrent booking operations

## Security & Authentication

### JWT Tokens
- **Signed Links**: All booking links use JWT with 24-hour expiry
- **Admin Authentication**: Bearer token required for admin endpoints
- **Phone Validation**: E164 format validation for all phone numbers

### Input Validation
- **Zod Schemas**: Type-safe validation for all API inputs
- **Rate Limiting**: Built into Motia framework
- **Error Handling**: Comprehensive error responses

## Development & Deployment

### Local Development
```bash
pnpm install          # Install dependencies
pnpm setup           # Generate JWT secret and .env
pnpm dev:full        # Start both backend and frontend
```

### Environment Variables
- `TWILIO_ACCOUNT_SID`: Twilio account identifier
- `TWILIO_AUTH_TOKEN`: Twilio authentication token
- `TWILIO_FROM_NUMBER`: Twilio phone number for sending SMS
- `HOST_SIGNING_SECRET`: JWT signing secret (auto-generated)
- `PUBLIC_APP_URL`: Frontend URL for generating links
- `TIMEZONE`: Timezone for scheduling (default: America/Chicago)

### Production Deployment
- **Backend**: Deploy to Motia Cloud
- **Frontend**: Deploy to Vercel or similar
- **Environment**: Set all required environment variables

## Key Files & Structure

### Backend Steps (`steps/`)
- `01-send-sms.step.ts`: SMS integration with Twilio
- `03-seed-next-session.step.ts`: Weekly session creation
- `04-book-from-link.step.ts`: Booking API endpoint
- `06-send-invite-blast.step.ts`: Monday invite automation
- `07-send-morning-reminder.step.ts`: Tuesday reminder automation
- `09-admin-friends-import.step.ts`: Admin friend management

### Frontend Components (`src/`)
- `App.tsx`: Main app with routing
- `components/UserInterface.tsx`: Public booking interface with calendar
- `components/AdminPanel.tsx`: Admin management interface with calendar
- `components/EnhancedCalendar.tsx`: Advanced calendar with modal support
- `components/CalendarView.tsx`: Legacy calendar visualization

### Types & Models (`types/`)
- `models.ts`: Zod schemas and TypeScript types
- `utils.ts`: JWT utilities, phone validation, date helpers

## Common Use Cases

### Adding New Features
1. Create new step files in `steps/` directory
2. Define event subscriptions and emissions
3. Update TypeScript types in `types/`
4. Add frontend components in `src/`
5. Test with Motia Workbench

### Debugging
- Use Motia Workbench for step visualization
- Check logs in development console
- Use `traceId` for request tracing
- Monitor SMS delivery in Twilio console

### Testing
- Use `scripts/seed-test-data.js` for test data
- Test with Twilio sandbox numbers
- Verify JWT token generation and validation
- Test booking flow end-to-end

This application demonstrates a complete event-driven architecture with real-world SMS integration, automated scheduling, and mobile-first user experience.
