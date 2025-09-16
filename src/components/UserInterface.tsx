import React, { useState, useEffect } from 'react'
import { Calendar, Clock, Users, MapPin, CheckCircle, AlertCircle } from 'lucide-react'
import { format, parseISO, isAfter, isBefore, addDays, startOfWeek, endOfWeek, eachDayOfInterval } from 'date-fns'
import EnhancedCalendar from './EnhancedCalendar'

interface Session {
  id: string
  date: string
  startTime: string
  endTime: string
  capacity: number
  status: 'draft' | 'published' | 'closed'
  location?: string
  createdAt: string
}

interface Booking {
  id: string
  friendName: string
  phoneMasked: string
  status: 'confirmed' | 'canceled' | 'waitlisted'
  createdAt: string
}

interface SessionInfo {
  session: Session
  bookings: Booking[]
}

const UserInterface: React.FC = () => {
  const [sessions, setSessions] = useState<SessionInfo[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [bookingStatus, setBookingStatus] = useState<'idle' | 'booking' | 'success' | 'error'>('idle')
  const [bookingMessage, setBookingMessage] = useState('')

  useEffect(() => {
    loadSessions()
  }, [])

  const loadSessions = async (retryCount = 0) => {
    try {
      setLoading(true)
      const response = await fetch('/api/session/next')
      if (response.ok) {
        const data = await response.json()
        // Transform API response to match calendar component expectations
        const sessionInfo = {
          session: data.session,
          bookings: data.roster.map((rosterItem: any, index: number) => ({
            id: `booking-${index}`,
            friendName: rosterItem.name,
            phoneMasked: rosterItem.phoneMasked,
            status: 'confirmed' as const,
            createdAt: new Date().toISOString()
          }))
        }
        // Convert single session to array format for calendar
        setSessions([sessionInfo])
      } else {
        setError('Failed to load session information')
      }
    } catch (err) {
      // If backend isn't ready yet, retry after a delay
      if (retryCount < 5) {
        setTimeout(() => {
          loadSessions(retryCount + 1)
        }, 2000) // Wait 2 seconds before retry
      } else {
        setError('Backend is not responding. Please check if the server is running.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleBookSession = async (sessionId: string) => {
    setBookingStatus('booking')
    setBookingMessage('')

    try {
      // In a real app, this would use a signed link with friend info
      // For demo purposes, we'll simulate a booking
      const response = await fetch('/api/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: sessionId,
          friendId: 'demo-friend-id', // This would come from the signed link
          friendName: 'Demo Friend',
          phoneE164: '+15551234567'
        })
      })

      if (response.ok) {
        setBookingStatus('success')
        setBookingMessage('Successfully booked! You will receive a confirmation SMS.')
        loadSessions() // Refresh to show updated booking count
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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Tuesday Wake Surf Club</h1>
            <p className="text-xl text-gray-600">Join us for an epic morning on the water!</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Booking Status Message */}
        {bookingMessage && (
          <div className={`mb-6 p-4 rounded-lg ${
            bookingStatus === 'success' 
              ? 'bg-green-50 text-green-700 border border-green-200' 
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}>
            {bookingMessage}
          </div>
        )}

        {/* Calendar */}
        <div className="mb-8">
          <EnhancedCalendar
            sessions={sessions}
            mode="public"
            onBookingCreate={handleBookSession}
            loading={bookingStatus === 'booking'}
          />
        </div>

        {/* Additional Info */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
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
