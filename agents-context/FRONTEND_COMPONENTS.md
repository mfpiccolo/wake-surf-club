# Wake Surf Club - Frontend Components

## Component Architecture

The frontend is built with **React 18** and **TypeScript**, using **Vite** for fast development and optimized builds. The design is **mobile-first** and optimized for the primary use case of friends booking sessions via SMS links.

## Main App Structure

### App.tsx - Main Application
```typescript
// Routing and navigation
<Router>
  <Routes>
    <Route path="/" element={<UserInterface />} />
    <Route path="/admin" element={<AdminPanel />} />
    <Route path="/book" element={<BookSession />} />
    <Route path="/cancel" element={<CancelSession />} />
    <Route path="/session/next" element={<NextSession />} />
  </Routes>
</Router>
```

**Features:**
- React Router for client-side navigation
- Responsive navigation bar
- Clean, modern design with Tailwind CSS
- Mobile-optimized layout

## Core Components

### UserInterface.tsx - Public Booking Interface

**Purpose:** Main interface for friends to view and book sessions

**Key Features:**
- **Session Display**: Shows next Tuesday session details
- **Real-time Status**: Live availability and booking count
- **Booking Button**: One-click booking with loading states
- **Roster Display**: Shows current confirmed attendees
- **Error Handling**: Clear feedback for all scenarios

**State Management:**
```typescript
const [sessionInfo, setSessionInfo] = useState<SessionInfo | null>(null)
const [loading, setLoading] = useState(false)
const [error, setError] = useState<string | null>(null)
const [bookingStatus, setBookingStatus] = useState<'idle' | 'booking' | 'success' | 'error'>('idle')
```

**API Integration:**
- `GET /api/session/next` - Load session information
- `POST /api/book` - Submit booking request

**UI Elements:**
- **Header**: Club branding and session date
- **Session Card**: Date, time, capacity, location
- **Booking Status**: Available/Full/Past indicators
- **Current Bookings**: List of confirmed attendees
- **What to Expect**: Information about the session

### AdminPanel.tsx - Admin Management Interface

**Purpose:** Administrative interface for managing friends and sessions

**Key Features:**
- **Tabbed Interface**: Users, Sessions, Settings
- **Friend Management**: Add, edit, delete friends
- **Session Overview**: View bookings and roster
- **Manual Triggers**: Send invites on-demand
- **Demo Data**: Seed test data for development

**State Management:**
```typescript
const [activeTab, setActiveTab] = useState<'users' | 'sessions' | 'settings'>('users')
const [friends, setFriends] = useState<Friend[]>([])
const [sessionInfo, setSessionInfo] = useState<SessionInfo | null>(null)
const [showAddUser, setShowAddUser] = useState(false)
```

**API Integration:**
- `GET /api/admin/friends` - Load friends list
- `POST /api/admin/friends/import` - Import friends
- `DELETE /api/admin/friends/{id}` - Delete friend
- `GET /api/admin/session/next` - Load session details
- `POST /api/admin/send-invites` - Manual invite trigger
- `POST /api/admin/seed-demo` - Seed demo data

**UI Elements:**
- **Navigation Tabs**: Users, Sessions, Settings
- **Friends Table**: Name, phone, status, actions
- **Add Friend Modal**: Form for adding new friends
- **Session Details**: Date, time, capacity, bookings
- **Action Buttons**: Send invites, seed data

### CalendarView.tsx - Calendar Visualization

**Purpose:** Visual calendar interface for viewing sessions

**Key Features:**
- **Monthly View**: Calendar grid with session indicators
- **Session Status**: Color-coded availability (green/yellow/red)
- **Navigation**: Previous/next month, today button
- **Session Details**: Click to view session information
- **Legend**: Status color explanations

**State Management:**
```typescript
const [currentDate, setCurrentDate] = useState(new Date())
```

**Props Interface:**
```typescript
interface CalendarViewProps {
  sessions: Array<{
    session: Session
    bookings: Booking[]
  }>
  onSessionSelect?: (session: Session) => void
}
```

**UI Elements:**
- **Calendar Header**: Month/year with navigation
- **Day Grid**: 7x6 grid with session indicators
- **Status Indicators**: Color-coded session status
- **Legend**: Status color explanations

## Component Patterns

### Loading States
```typescript
// Loading spinner with message
{loading && (
  <div className="text-center">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
    <p className="mt-4 text-gray-600">Loading session information...</p>
  </div>
)}
```

### Error Handling
```typescript
// Error display with icon
{error && (
  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
    {error}
  </div>
)}
```

### Success States
```typescript
// Success message with styling
{bookingMessage && (
  <div className={`p-3 rounded-lg text-sm ${
    bookingStatus === 'success' 
      ? 'bg-green-50 text-green-700 border border-green-200' 
      : 'bg-red-50 text-red-700 border border-red-200'
  }`}>
    {bookingMessage}
  </div>
)}
```

### Form Handling
```typescript
// Controlled form inputs
const [newUser, setNewUser] = useState({ name: '', phone: '' })

const handleAddUser = async (e: React.FormEvent) => {
  e.preventDefault()
  if (!newUser.name || !newUser.phone) return
  
  try {
    const response = await fetch('/api/admin/friends/import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ friends: [newUser] })
    })
    // Handle response...
  } catch (err) {
    setError('Failed to add user')
  }
}
```

## Styling & Design

### Tailwind CSS Classes
```typescript
// Primary button
className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"

// Secondary button
className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"

// Card container
className="bg-white shadow-lg rounded-xl overflow-hidden"

// Status badges
className={`px-2 py-1 text-xs font-semibold rounded-full ${
  status === 'confirmed' 
    ? 'bg-green-100 text-green-800' 
    : 'bg-yellow-100 text-yellow-800'
}`}
```

### Responsive Design
```typescript
// Mobile-first grid
className="grid grid-cols-1 md:grid-cols-2 gap-6"

// Responsive text
className="text-2xl md:text-3xl font-bold"

// Mobile navigation
className="flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-4"
```

### Color Scheme
- **Primary**: Blue (#2563eb) for actions and branding
- **Success**: Green (#059669) for confirmed states
- **Warning**: Yellow (#d97706) for partial states
- **Error**: Red (#dc2626) for errors and full states
- **Neutral**: Gray scale for text and backgrounds

## API Integration Patterns

### Fetch with Error Handling
```typescript
const loadSessionInfo = async () => {
  try {
    setLoading(true)
    const response = await fetch('/api/session/next')
    if (response.ok) {
      const data = await response.json()
      setSessionInfo(data)
    } else {
      setError('Failed to load session information')
    }
  } catch (err) {
    setError('Failed to load session information')
  } finally {
    setLoading(false)
  }
}
```

### POST with JSON Body
```typescript
const handleBookSession = async () => {
  try {
    const response = await fetch('/api/book', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: sessionInfo.session.id,
        friendId: 'demo-friend-id',
        friendName: 'Demo Friend',
        phoneE164: '+15551234567'
      })
    })
    
    if (response.ok) {
      setBookingStatus('success')
      setBookingMessage('Successfully booked!')
    } else {
      const errorData = await response.json()
      setBookingStatus('error')
      setBookingMessage(errorData.error || 'Booking failed')
    }
  } catch (err) {
    setBookingStatus('error')
    setBookingMessage('Booking failed. Please try again.')
  }
}
```

## Development Patterns

### Component Structure
```typescript
// Standard component pattern
const ComponentName: React.FC = () => {
  // State declarations
  const [state, setState] = useState(initialValue)
  
  // Effect hooks
  useEffect(() => {
    // Side effects
  }, [dependencies])
  
  // Event handlers
  const handleEvent = async () => {
    // Event handling logic
  }
  
  // Render
  return (
    <div className="container">
      {/* JSX content */}
    </div>
  )
}
```

### Type Safety
```typescript
// Interface definitions
interface SessionInfo {
  session: Session
  bookings: Booking[]
}

// Props typing
interface ComponentProps {
  sessions: SessionInfo[]
  onSelect?: (session: Session) => void
}

// State typing
const [sessionInfo, setSessionInfo] = useState<SessionInfo | null>(null)
```

### Error Boundaries
```typescript
// Error boundary for component errors
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }
  
  static getDerivedStateFromError(error) {
    return { hasError: true }
  }
  
  render() {
    if (this.state.hasError) {
      return <div>Something went wrong.</div>
    }
    return this.props.children
  }
}
```

## Testing Considerations

### Component Testing
- Test user interactions (clicks, form submissions)
- Test API integration (success/error states)
- Test responsive behavior
- Test accessibility features

### Integration Testing
- Test complete booking flow
- Test admin friend management
- Test error scenarios
- Test loading states

### E2E Testing
- Test SMS link to booking flow
- Test admin panel functionality
- Test mobile responsiveness
- Test cross-browser compatibility

This frontend architecture provides a clean, maintainable, and user-friendly interface for the wake surf club management system.
