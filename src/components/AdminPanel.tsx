import React, { useState, useEffect } from 'react'
import { Users, Calendar, Settings, Plus, Edit, Trash2, Send, Download } from 'lucide-react'
import { format, parseISO, addDays } from 'date-fns'

interface Friend {
  id: string
  name: string
  phone: string
  phoneE164: string
  active: boolean
  createdAt: string
}

interface Session {
  id: string
  date: string
  startTime: string
  endTime: string
  capacity: number
  status: string
  location?: string
}

interface Booking {
  id: string
  friendName: string
  phoneMasked: string
  status: 'confirmed' | 'waitlisted'
  createdAt: string
}

interface SessionInfo {
  session: Session
  bookings: Booking[]
}

const AdminPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'users' | 'sessions' | 'settings'>('users')
  const [friends, setFriends] = useState<Friend[]>([])
  const [sessionInfo, setSessionInfo] = useState<SessionInfo | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  // User management state
  const [showAddUser, setShowAddUser] = useState(false)
  const [editingUser, setEditingUser] = useState<Friend | null>(null)
  const [newUser, setNewUser] = useState({ name: '', phone: '' })

  useEffect(() => {
    loadFriends()
    loadSessionInfo()
  }, [])

  const loadFriends = async (retryCount = 0) => {
    try {
      setLoading(true)
      // This would call your friends API endpoint
      const response = await fetch('/api/admin/friends')
      if (response.ok) {
        const data = await response.json()
        setFriends(data.friends || [])
      }
    } catch (err) {
      // If backend isn't ready yet, retry after a delay
      if (retryCount < 5) {
        setTimeout(() => {
          loadFriends(retryCount + 1)
        }, 2000) // Wait 2 seconds before retry
      } else {
        setError('Backend is not responding. Please check if the server is running.')
      }
    } finally {
      setLoading(false)
    }
  }

  const loadSessionInfo = async (retryCount = 0) => {
    try {
      const response = await fetch('/api/admin/session/next')
      if (response.ok) {
        const data = await response.json()
        setSessionInfo(data)
      }
    } catch (err) {
      // If backend isn't ready yet, retry after a delay
      if (retryCount < 5) {
        setTimeout(() => {
          loadSessionInfo(retryCount + 1)
        }, 2000) // Wait 2 seconds before retry
      } else {
        setError('Backend is not responding. Please check if the server is running.')
      }
    }
  }

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newUser.name || !newUser.phone) return

    try {
      const response = await fetch('/api/admin/friends/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          friends: [newUser]
        })
      })

      if (response.ok) {
        setNewUser({ name: '', phone: '' })
        setShowAddUser(false)
        loadFriends()
      }
    } catch (err) {
      setError('Failed to add user')
    }
  }

  const handleDeleteUser = async (friendId: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return

    try {
      const response = await fetch(`/api/admin/friends/${friendId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        loadFriends()
      }
    } catch (err) {
      setError('Failed to delete user')
    }
  }

  const handleSendInvites = async () => {
    try {
      const response = await fetch('/api/admin/send-invites', {
        method: 'POST'
      })

      if (response.ok) {
        alert('Invites sent successfully!')
      }
    } catch (err) {
      setError('Failed to send invites')
    }
  }

  const handleSeedDemoData = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/admin/seed-demo', {
        method: 'POST'
      })

      if (response.ok) {
        const data = await response.json()
        alert(`Demo data seeded! Created ${data.friendsCreated} friends and session.`)
        loadFriends()
        loadSessionInfo()
      } else {
        setError('Failed to seed demo data')
      }
    } catch (err) {
      setError('Failed to seed demo data')
    } finally {
      setLoading(false)
    }
  }

  const formatPhone = (phone: string) => {
    // Format phone number for display
    const cleaned = phone.replace(/\D/g, '')
    if (cleaned.length === 10) {
      return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`
    }
    return phone
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Wake Surf Club Admin</h1>
              <p className="text-gray-600">Manage your Tuesday morning sessions</p>
            </div>
            <div className="flex space-x-4">
              <button
                onClick={handleSendInvites}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2"
              >
                <Send className="w-4 h-4" />
                <span>Send Invites</span>
              </button>
              <button
                onClick={handleSeedDemoData}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Seed Demo Data</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {[
              { id: 'users', label: 'Users', icon: Users },
              { id: 'sessions', label: 'Sessions', icon: Calendar },
              { id: 'settings', label: 'Settings', icon: Settings }
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id as any)}
                className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Friends Management</h2>
              <button
                onClick={() => setShowAddUser(true)}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add Friend</span>
              </button>
            </div>

            {/* Add User Modal */}
            {showAddUser && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white rounded-lg p-6 w-full max-w-md">
                  <h3 className="text-lg font-semibold mb-4">Add New Friend</h3>
                  <form onSubmit={handleAddUser}>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Name
                        </label>
                        <input
                          type="text"
                          value={newUser.name}
                          onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Phone Number
                        </label>
                        <input
                          type="tel"
                          value={newUser.phone}
                          onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="(555) 123-4567"
                          required
                        />
                      </div>
                    </div>
                    <div className="flex justify-end space-x-3 mt-6">
                      <button
                        type="button"
                        onClick={() => setShowAddUser(false)}
                        className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                      >
                        Add Friend
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Friends List */}
            <div className="bg-white shadow rounded-lg overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Phone
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Added
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {friends.map((friend) => (
                    <tr key={friend.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {friend.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatPhone(friend.phone)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          friend.active 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {friend.active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {format(parseISO(friend.createdAt), 'MMM d, yyyy')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                        <button
                          onClick={() => setEditingUser(friend)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteUser(friend.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Sessions Tab */}
        {activeTab === 'sessions' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Next Session</h2>
            
            {sessionInfo ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Session Details */}
                <div className="bg-white shadow rounded-lg p-6">
                  <h3 className="text-lg font-semibold mb-4">Session Details</h3>
                  <div className="space-y-3">
                    <div>
                      <span className="font-medium text-gray-700">Date:</span>
                      <span className="ml-2 text-gray-900">
                        {format(parseISO(sessionInfo.session.date), 'EEEE, MMMM d, yyyy')}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Time:</span>
                      <span className="ml-2 text-gray-900">
                        {sessionInfo.session.startTime} - {sessionInfo.session.endTime}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Capacity:</span>
                      <span className="ml-2 text-gray-900">{sessionInfo.session.capacity}</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Status:</span>
                      <span className={`ml-2 px-2 py-1 text-xs font-semibold rounded-full ${
                        sessionInfo.session.status === 'active' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {sessionInfo.session.status}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Bookings */}
                <div className="bg-white shadow rounded-lg p-6">
                  <h3 className="text-lg font-semibold mb-4">Bookings ({sessionInfo.bookings.length})</h3>
                  <div className="space-y-3">
                    {sessionInfo.bookings.map((booking) => (
                      <div key={booking.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <div className="font-medium text-gray-900">{booking.friendName}</div>
                          <div className="text-sm text-gray-500">{booking.phoneMasked}</div>
                        </div>
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                          booking.status === 'confirmed' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {booking.status}
                        </span>
                      </div>
                    ))}
                    {sessionInfo.bookings.length === 0 && (
                      <p className="text-gray-500 text-center py-4">No bookings yet</p>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white shadow rounded-lg p-6">
                <p className="text-gray-500">No upcoming session found</p>
              </div>
            )}
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Settings</h2>
            <div className="bg-white shadow rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4">Session Configuration</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Session Capacity
                  </label>
                  <input
                    type="number"
                    defaultValue="3"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Session Time
                  </label>
                  <input
                    type="text"
                    defaultValue="7:00 AM - 9:00 AM"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    placeholder="Lake location or address"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div className="mt-6">
                <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
                  Save Settings
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminPanel
