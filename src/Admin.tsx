import React, { useState } from 'react'

interface Friend {
  name: string
  phone: string
}

interface SessionInfo {
  session: {
    id: string
    date: string
    startTime: string
    endTime: string
    capacity: number
    status: string
    location: string | null
  }
  bookings: Array<{
    id: string
    friendName: string
    phoneMasked: string
    status: string
    createdAt: string
  }>
  waitlist: Array<{
    id: string
    friendName: string
    phoneMasked: string
    createdAt: string
  }>
  stats: {
    confirmed: number
    waitlisted: number
    available: number
  }
}

// API functions
async function importFriends(friends: Friend[], token: string) {
  const response = await fetch('/admin/friends/import', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ friends })
  })
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Import failed')
  }
  
  return response.json()
}

async function getSessionInfo(token: string): Promise<SessionInfo> {
  const response = await fetch('/admin/session/next', {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  })
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to get session info')
  }
  
  return response.json()
}

async function sendInvites(token: string) {
  const response = await fetch('/admin/invite/send', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  })
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Failed to send invites')
  }
  
  return response.json()
}

function Admin() {
  const [token, setToken] = useState('')
  const [friendsText, setFriendsText] = useState('')
  const [sessionInfo, setSessionInfo] = useState<SessionInfo | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const parseFriends = (text: string): Friend[] => {
    const lines = text.trim().split('\n').filter(line => line.trim())
    return lines.map(line => {
      const [name, phone] = line.split(',').map(s => s.trim())
      return { name, phone }
    }).filter(friend => friend.name && friend.phone)
  }

  const handleImportFriends = async () => {
    if (!token) {
      setError('Admin token required')
      return
    }

    setLoading(true)
    setError(null)
    setSuccess(null)

    try {
      const friends = parseFriends(friendsText)
      if (friends.length === 0) {
        throw new Error('No valid friends found. Format: Name, Phone')
      }

      const result = await importFriends(friends, token)
      setSuccess(`Imported ${result.imported} friends successfully`)
      setFriendsText('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Import failed')
    } finally {
      setLoading(false)
    }
  }

  const handleGetSessionInfo = async () => {
    if (!token) {
      setError('Admin token required')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const info = await getSessionInfo(token)
      setSessionInfo(info)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get session info')
    } finally {
      setLoading(false)
    }
  }

  const handleSendInvites = async () => {
    if (!token) {
      setError('Admin token required')
      return
    }

    setLoading(true)
    setError(null)
    setSuccess(null)

    try {
      const result = await sendInvites(token)
      setSuccess(`Invites sent to ${result.friendCount} friends`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send invites')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container">
      <div className="card">
        <h1 className="title">Admin Panel</h1>
        <p className="subtitle">Manage your Tuesday WakeSurf Club</p>

        <div className="admin-section">
          <div className="form-group">
            <label className="form-label">Admin Token</label>
            <input
              type="password"
              className="form-input"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Enter your admin token"
            />
          </div>

          {error && <div className="message error">{error}</div>}
          {success && <div className="message success">{success}</div>}

          <div className="admin-section">
            <h2 className="admin-title">Import Friends</h2>
            <div className="form-group">
              <label className="form-label">
                Friends List (one per line: Name, Phone)
              </label>
              <textarea
                className="form-textarea"
                value={friendsText}
                onChange={(e) => setFriendsText(e.target.value)}
                placeholder="John Doe, +1234567890&#10;Jane Smith, +1987654321&#10;..."
              />
            </div>
            <button
              className="button"
              onClick={handleImportFriends}
              disabled={loading || !friendsText.trim()}
            >
              {loading && <div className="loading"></div>}
              Import Friends
            </button>
          </div>

          <div className="admin-section">
            <h2 className="admin-title">Session Management</h2>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <button
                className="button secondary"
                onClick={handleGetSessionInfo}
                disabled={loading}
              >
                {loading && <div className="loading"></div>}
                View Session Info
              </button>
              <button
                className="button"
                onClick={handleSendInvites}
                disabled={loading}
              >
                {loading && <div className="loading"></div>}
                Send Invites Now
              </button>
            </div>
          </div>

          {sessionInfo && (
            <div className="admin-section">
              <h2 className="admin-title">Current Session</h2>
              <div className="session-info">
                <div className="session-time">
                  Tuesday {sessionInfo.session.startTime}–{sessionInfo.session.endTime}
                </div>
                <div className="session-date">
                  {new Date(sessionInfo.session.date).toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </div>
                
                <div className="stats">
                  <div className="stat">
                    <div className="stat-number">{sessionInfo.stats.confirmed}</div>
                    <div className="stat-label">Confirmed</div>
                  </div>
                  <div className="stat">
                    <div className="stat-number">{sessionInfo.stats.waitlisted}</div>
                    <div className="stat-label">Waitlisted</div>
                  </div>
                  <div className="stat">
                    <div className="stat-number">{sessionInfo.stats.available}</div>
                    <div className="stat-label">Available</div>
                  </div>
                </div>
              </div>

              {sessionInfo.bookings.length > 0 && (
                <div>
                  <h3 style={{ marginBottom: '12px', color: '#2d3748' }}>Confirmed Bookings</h3>
                  <div className="friends-list">
                    {sessionInfo.bookings.map((booking) => (
                      <div key={booking.id} className="friend-item">
                        <div className="friend-info">
                          <div className="friend-name">{booking.friendName}</div>
                          <div className="friend-phone">{booking.phoneMasked}</div>
                        </div>
                        <div style={{ fontSize: '0.9rem', color: '#718096' }}>
                          {new Date(booking.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {sessionInfo.waitlist.length > 0 && (
                <div style={{ marginTop: '16px' }}>
                  <h3 style={{ marginBottom: '12px', color: '#2d3748' }}>Waitlist</h3>
                  <div className="friends-list">
                    {sessionInfo.waitlist.map((booking) => (
                      <div key={booking.id} className="friend-item">
                        <div className="friend-info">
                          <div className="friend-name">{booking.friendName}</div>
                          <div className="friend-phone">{booking.phoneMasked}</div>
                        </div>
                        <div style={{ fontSize: '0.9rem', color: '#718096' }}>
                          {new Date(booking.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div style={{ marginTop: '32px', textAlign: 'center' }}>
          <a href="/" className="button secondary">
            Back to Home
          </a>
        </div>
      </div>
    </div>
  )
}

export default Admin
