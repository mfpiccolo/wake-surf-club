import React, { useState, useEffect } from 'react'
import { Calendar, Clock, Users, MapPin, CheckCircle, AlertCircle } from 'lucide-react'
import { format, parseISO, isAfter, isBefore, addDays, startOfWeek, endOfWeek, eachDayOfInterval } from 'date-fns'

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
  roster: Booking[]
  stats: {
    confirmed: number
    available: number
  }
}

const UserInterface: React.FC = () => {
  const [sessionInfo, setSessionInfo] = useState<SessionInfo | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [bookingStatus, setBookingStatus] = useState<'idle' | 'booking' | 'success' | 'error'>('idle')
  const [bookingMessage, setBookingMessage] = useState('')

  useEffect(() => {
    loadSessionInfo()
  }, [])

  const loadSessionInfo = async (retryCount = 0) => {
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
      // If backend isn't ready yet, retry after a delay
      if (retryCount < 5) {
        setTimeout(() => {
          loadSessionInfo(retryCount + 1)
        }, 2000) // Wait 2 seconds before retry
      } else {
        setError('Backend is not responding. Please check if the server is running.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleBookSession = async () => {
    if (!sessionInfo) return

    setBookingStatus('booking')
    setBookingMessage('')

    try {
      // In a real app, this would use a signed link with friend info
      // For demo purposes, we'll simulate a booking
      const response = await fetch('/api/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: sessionInfo.session.id,
          friendId: 'demo-friend-id', // This would come from the signed link
          friendName: 'Demo Friend',
          phoneE164: '+15551234567'
        })
      })

      if (response.ok) {
        setBookingStatus('success')
        setBookingMessage('Successfully booked! You will receive a confirmation SMS.')
        loadSessionInfo() // Refresh to show updated booking count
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

  const isSessionFull = sessionInfo && sessionInfo.roster.length >= sessionInfo.session.capacity
  const isSessionPast = sessionInfo && isBefore(parseISO(sessionInfo.session.date), new Date())
  const canBook = sessionInfo && !isSessionFull && !isSessionPast && sessionInfo.session.status === 'active'

  const getBookingStatusText = () => {
    if (isSessionPast) return 'Session has passed'
    if (isSessionFull) return 'Session is full'
    if (sessionInfo?.session.status !== 'active') return 'Session not available'
    return 'Available to book'
  }

  const getBookingStatusColor = () => {
    if (isSessionPast || isSessionFull || sessionInfo?.session.status !== 'active') {
      return 'text-red-600'
    }
    return 'text-green-600'
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading session information...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Error</h2>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    )
  }

  if (!sessionInfo) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">No Upcoming Sessions</h2>
          <p className="text-gray-600">Check back later for the next Tuesday session!</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Tuesday Wake Surf Club</h1>
            <p className="text-xl text-gray-600">Join us for an epic morning on the water!</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Session Card */}
        <div className="bg-white shadow-lg rounded-xl overflow-hidden">
          {/* Session Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-8 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold mb-2">Next Session</h2>
                <p className="text-blue-100">
                  {format(parseISO(sessionInfo.session.date), 'EEEE, MMMM d, yyyy')}
                </p>
              </div>
              <div className="text-right">
                <div className="flex items-center space-x-2 mb-2">
                  <Clock className="w-5 h-5" />
                  <span className="text-lg font-semibold">
                    {sessionInfo.session.startTime} - {sessionInfo.session.endTime}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <Users className="w-5 h-5" />
                  <span>
                    {sessionInfo.roster.length} / {sessionInfo.session.capacity} spots filled
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Session Details */}
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              {/* Session Info */}
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <Calendar className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Date</p>
                    <p className="font-semibold text-gray-900">
                      {format(parseISO(sessionInfo.session.date), 'EEEE, MMMM d, yyyy')}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <Clock className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Time</p>
                    <p className="font-semibold text-gray-900">
                      {sessionInfo.session.startTime} - {sessionInfo.session.endTime}
                    </p>
                  </div>
                </div>

                {sessionInfo.session.location && (
                  <div className="flex items-center space-x-3">
                    <MapPin className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Location</p>
                      <p className="font-semibold text-gray-900">{sessionInfo.session.location}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Booking Status */}
              <div className="space-y-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-3">Booking Status</h3>
                  <div className="flex items-center space-x-2 mb-2">
                    {canBook ? (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-red-500" />
                    )}
                    <span className={`font-medium ${getBookingStatusColor()}`}>
                      {getBookingStatusText()}
                    </span>
                  </div>
                  
                  <div className="text-sm text-gray-600">
                    <p>Capacity: {sessionInfo.session.capacity} people</p>
                    <p>Booked: {sessionInfo.roster.length} people</p>
                    <p>Available: {Math.max(0, sessionInfo.session.capacity - sessionInfo.roster.length)} spots</p>
                  </div>
                </div>

                {/* Booking Button */}
                <button
                  onClick={handleBookSession}
                  disabled={!canBook || bookingStatus === 'booking'}
                  className={`w-full py-3 px-4 rounded-lg font-semibold transition-colors ${
                    canBook && bookingStatus !== 'booking'
                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  {bookingStatus === 'booking' ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Booking...</span>
                    </div>
                  ) : (
                    'Book This Session'
                  )}
                </button>

                {/* Booking Message */}
                {bookingMessage && (
                  <div className={`p-3 rounded-lg text-sm ${
                    bookingStatus === 'success' 
                      ? 'bg-green-50 text-green-700 border border-green-200' 
                      : 'bg-red-50 text-red-700 border border-red-200'
                  }`}>
                    {bookingMessage}
                  </div>
                )}
              </div>
            </div>

            {/* Current Bookings */}
            {sessionInfo.roster.length > 0 && (
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Current Bookings ({sessionInfo.roster.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {sessionInfo.roster.map((booking) => (
                    <div key={booking.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900">{booking.friendName}</p>
                        <p className="text-sm text-gray-500">{booking.phoneMasked}</p>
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
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Additional Info */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-3">What to Expect</h3>
          <ul className="space-y-2 text-blue-800">
            <li>• 2-hour wake surfing session every Tuesday morning</li>
            <li>• All equipment provided (boards, life jackets, etc.)</li>
            <li>• Experienced instructor and boat driver</li>
            <li>• Perfect for all skill levels</li>
            <li>• Bring water, sunscreen, and a positive attitude!</li>
          </ul>
        </div>

        {/* Contact Info */}
        <div className="mt-6 text-center text-gray-600">
          <p>Questions? Contact the host directly via SMS</p>
          <p className="text-sm mt-1">You'll receive booking confirmations and reminders via text message</p>
        </div>
      </div>
    </div>
  )
}

export default UserInterface
