import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, useSearchParams } from 'react-router-dom'
import Admin from './Admin'

// Types
interface Session {
  id: string
  date: string
  startTime: string
  endTime: string
  capacity: number
  status: string
  location: string | null
}

interface RosterItem {
  name: string
  phoneMasked: string
}

interface SessionInfo {
  session: Session
  roster: RosterItem[]
  stats: {
    confirmed: number
    available: number
  }
}

interface BookResponse {
  status: 'confirmed' | 'full' | 'waitlisted'
  roster: RosterItem[]
}

// API functions
async function fetchSessionInfo(): Promise<SessionInfo> {
  const response = await fetch('/api/session/next')
  if (!response.ok) {
    throw new Error('Failed to fetch session info')
  }
  return response.json()
}

async function bookSession(token: string): Promise<BookResponse> {
  const response = await fetch('/api/book', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ token }),
  })
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Booking failed')
  }
  
  return response.json()
}

async function cancelSession(token: string): Promise<void> {
  const response = await fetch('/api/cancel', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ token }),
  })
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Cancellation failed')
  }
}

// Components
function LoadingSpinner() {
  return <div className="loading"></div>
}

function Message({ type, children }: { type: 'success' | 'error' | 'info', children: React.ReactNode }) {
  return <div className={`message ${type}`}>{children}</div>
}

function RosterCard({ roster, capacity }: { roster: RosterItem[], capacity: number }) {
  const emptySlots = Math.max(0, capacity - roster.length)
  
  return (
    <div className="roster">
      <div className="roster-title">Current Roster</div>
      <div className="roster-list">
        {roster.map((member, index) => (
          <div key={index} className="roster-item">
            {member.name}
          </div>
        ))}
        {Array.from({ length: emptySlots }, (_, index) => (
          <div key={`empty-${index}`} className="roster-item empty">
            Available
          </div>
        ))}
      </div>
    </div>
  )
}

function BookingPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const [sessionInfo, setSessionInfo] = useState<SessionInfo | null>(null)
  const [loading, setLoading] = useState(true)
  const [booking, setBooking] = useState<BookResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [actionLoading, setActionLoading] = useState(false)

  useEffect(() => {
    loadSessionInfo()
  }, [])

  const loadSessionInfo = async () => {
    try {
      const info = await fetchSessionInfo()
      setSessionInfo(info)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load session info')
    } finally {
      setLoading(false)
    }
  }

  const handleBook = async () => {
    if (!token) {
      setError('No booking token provided')
      return
    }

    setActionLoading(true)
    setError(null)

    try {
      const result = await bookSession(token)
      setBooking(result)
      setSessionInfo(prev => prev ? { ...prev, roster: result.roster, stats: { confirmed: result.roster.length, available: Math.max(0, prev.session.capacity - result.roster.length) } } : null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Booking failed')
    } finally {
      setActionLoading(false)
    }
  }

  const handleCancel = async () => {
    if (!token) {
      setError('No cancellation token provided')
      return
    }

    setActionLoading(true)
    setError(null)

    try {
      await cancelSession(token)
      setBooking(null)
      await loadSessionInfo() // Refresh session info
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cancellation failed')
    } finally {
      setActionLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="container">
        <div className="card">
          <LoadingSpinner />
          <p>Loading session info...</p>
        </div>
      </div>
    )
  }

  if (error && !sessionInfo) {
    return (
      <div className="container">
        <div className="card">
          <Message type="error">{error}</Message>
          <button className="button" onClick={loadSessionInfo}>
            Try Again
          </button>
        </div>
      </div>
    )
  }

  if (!sessionInfo) {
    return (
      <div className="container">
        <div className="card">
          <Message type="error">No session found</Message>
        </div>
      </div>
    )
  }

  const { session, roster, stats } = sessionInfo
  const isBooked = booking?.status === 'confirmed'
  const isFull = stats.available === 0 && !isBooked
  const isWaitlisted = booking?.status === 'waitlisted'

  return (
    <div className="container">
      <div className="card">
        <h1 className="title">Tuesday WakeSurf Club</h1>
        <p className="subtitle">Book your spot for the next session</p>

        <div className="session-info">
          <div className="session-time">Tuesday 7:00–9:00am</div>
          <div className="session-date">{new Date(session.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
          
          <div className="stats">
            <div className="stat">
              <div className="stat-number">{stats.confirmed}</div>
              <div className="stat-label">Booked</div>
            </div>
            <div className="stat">
              <div className="stat-number">{stats.available}</div>
              <div className="stat-label">Available</div>
            </div>
            <div className="stat">
              <div className="stat-number">{session.capacity}</div>
              <div className="stat-label">Total</div>
            </div>
          </div>
        </div>

        <RosterCard roster={roster} capacity={session.capacity} />

        {error && <Message type="error">{error}</Message>}
        
        {booking?.status === 'confirmed' && (
          <Message type="success">
            You're confirmed for Tuesday's session! Check your texts for calendar invite and cancellation link.
          </Message>
        )}

        {booking?.status === 'waitlisted' && (
          <Message type="info">
            You're on the waitlist! We'll text you if a spot opens up.
          </Message>
        )}

        {booking?.status === 'full' && (
          <Message type="error">
            Sorry, the session is full! Try again next week.
          </Message>
        )}

        <div style={{ marginTop: '24px' }}>
          {!isBooked && !isFull && !isWaitlisted && (
            <button 
              className="button" 
              onClick={handleBook}
              disabled={actionLoading}
            >
              {actionLoading && <LoadingSpinner />}
              Book My Spot
            </button>
          )}

          {isBooked && (
            <button 
              className="button danger" 
              onClick={handleCancel}
              disabled={actionLoading}
            >
              {actionLoading && <LoadingSpinner />}
              Cancel My Spot
            </button>
          )}

          {isFull && (
            <button className="button" disabled>
              Session Full
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

function LandingPage() {
  return (
    <div className="container">
      <div className="card">
        <h1 className="title">Tuesday WakeSurf Club</h1>
        <p className="subtitle">Join us for Tuesday morning wake surfing sessions</p>
        
        <div className="session-info">
          <div className="session-time">Every Tuesday 7:00–9:00am</div>
          <div className="session-date">Next session coming up!</div>
        </div>

        <p style={{ marginBottom: '24px', color: '#718096' }}>
          Get your booking link via text message from the host, or check the current session status below.
        </p>

        <a href="/session/next" className="button secondary">
          View Current Session
        </a>
        
        <a href="/admin" className="button secondary" style={{ marginTop: '12px' }}>
          Admin Panel
        </a>
      </div>
    </div>
  )
}

function SessionInfoPage() {
  const [sessionInfo, setSessionInfo] = useState<SessionInfo | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadSessionInfo()
  }, [])

  const loadSessionInfo = async () => {
    try {
      const info = await fetchSessionInfo()
      setSessionInfo(info)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load session info')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="container">
        <div className="card">
          <LoadingSpinner />
          <p>Loading session info...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container">
        <div className="card">
          <Message type="error">{error}</Message>
          <button className="button" onClick={loadSessionInfo}>
            Try Again
          </button>
        </div>
      </div>
    )
  }

  if (!sessionInfo) {
    return (
      <div className="container">
        <div className="card">
          <Message type="error">No session found</Message>
        </div>
      </div>
    )
  }

  const { session, roster, stats } = sessionInfo

  return (
    <div className="container">
      <div className="card">
        <h1 className="title">Current Session</h1>
        
        <div className="session-info">
          <div className="session-time">Tuesday 7:00–9:00am</div>
          <div className="session-date">{new Date(session.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
          
          <div className="stats">
            <div className="stat">
              <div className="stat-number">{stats.confirmed}</div>
              <div className="stat-label">Booked</div>
            </div>
            <div className="stat">
              <div className="stat-number">{stats.available}</div>
              <div className="stat-label">Available</div>
            </div>
            <div className="stat">
              <div className="stat-number">{session.capacity}</div>
              <div className="stat-label">Total</div>
            </div>
          </div>
        </div>

        <RosterCard roster={roster} capacity={session.capacity} />

        <div style={{ marginTop: '24px' }}>
          <a href="/" className="button secondary">
            Back to Home
          </a>
        </div>
      </div>
    </div>
  )
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/book" element={<BookingPage />} />
        <Route path="/cancel" element={<BookingPage />} />
        <Route path="/session/next" element={<SessionInfoPage />} />
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </Router>
  )
}

export default App
