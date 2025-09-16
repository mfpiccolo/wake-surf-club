import { ApiRouteConfig, Handlers } from 'motia'
import { z } from 'zod'
import { verifyHostToken } from '../types/utils'
import { Session, Booking, Friend } from '../types/models'

export const config: ApiRouteConfig = {
  type: 'api',
  name: 'AdminSessionInfo',
  description: 'Get detailed session information for admin',
  method: 'GET',
  path: '/admin/session/next',
  responseSchema: {
    200: z.object({
      session: z.object({
        id: z.string(),
        date: z.string(),
        startTime: z.string(),
        endTime: z.string(),
        capacity: z.number(),
        status: z.string(),
        location: z.string().nullable()
      }),
      bookings: z.array(z.object({
        id: z.string(),
        friendName: z.string(),
        phoneMasked: z.string(),
        status: z.string(),
        createdAt: z.string()
      })),
      waitlist: z.array(z.object({
        id: z.string(),
        friendName: z.string(),
        phoneMasked: z.string(),
        createdAt: z.string()
      })),
      stats: z.object({
        confirmed: z.number(),
        waitlisted: z.number(),
        available: z.number()
      })
    }),
    401: z.object({ error: z.string() }),
    404: z.object({ error: z.string() }),
    500: z.object({ error: z.string() })
  },
  emits: [],
  flows: ['wake-surf-club']
}

export const handler: Handlers['AdminSessionInfo'] = async (req, { emit, logger, state, traceId }) => {
  try {
    // Verify admin authentication
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return {
        status: 401,
        body: { error: 'Authorization header required' }
      }
    }
    
    const token = authHeader.substring(7)
    const secret = process.env.HOST_SIGNING_SECRET
    if (!secret) {
      throw new Error('Host signing secret not configured')
    }
    
    if (!verifyHostToken(token, secret)) {
      return {
        status: 401,
        body: { error: 'Invalid admin token' }
      }
    }
    
    // Get the next Tuesday session
    const nextTuesdayDate = new Date()
    nextTuesdayDate.setDate(nextTuesdayDate.getDate() + (2 - nextTuesdayDate.getDay() + 7) % 7) // Next Tuesday
    const dateStr = nextTuesdayDate.toISOString().split('T')[0]
    
    const session = await state.get('sessions', dateStr) as Session
    if (!session) {
      return {
        status: 404,
        body: { error: 'No session found for next Tuesday' }
      }
    }
    
    // Get all bookings for this session
    const allBookings = await state.getAll('bookings')
    const allFriends = await state.getAll('friends')
    
    const sessionBookings = Object.values(allBookings).filter(
      (booking: any) => booking.sessionId === session.id
    ) as Booking[]
    
    // Separate confirmed and waitlisted bookings
    const confirmedBookings = sessionBookings.filter(b => b.status === 'confirmed')
    const waitlistedBookings = sessionBookings.filter(b => b.status === 'waitlisted')
    
    // Build booking details
    const bookings = confirmedBookings.map((booking: Booking) => {
      const friend = allFriends[booking.friendId] as Friend
      return {
        id: booking.id,
        friendName: friend?.name || 'Unknown',
        phoneMasked: booking.phoneE164.replace(/(\+\d{1,3})\d{3}(\d{3})\d{4}/, '$1***-***-$2'),
        status: booking.status,
        createdAt: booking.createdAt
      }
    })
    
    const waitlist = waitlistedBookings.map((booking: Booking) => {
      const friend = allFriends[booking.friendId] as Friend
      return {
        id: booking.id,
        friendName: friend?.name || 'Unknown',
        phoneMasked: booking.phoneE164.replace(/(\+\d{1,3})\d{3}(\d{3})\d{4}/, '$1***-***-$2'),
        createdAt: booking.createdAt
      }
    })
    
    const stats = {
      confirmed: confirmedBookings.length,
      waitlisted: waitlistedBookings.length,
      available: Math.max(0, session.capacity - confirmedBookings.length)
    }
    
    logger.info('Admin session info retrieved', { 
      sessionId: session.id, 
      confirmed: stats.confirmed,
      available: stats.available,
      traceId 
    })
    
    return {
      status: 200,
      body: {
        session: {
          id: session.id,
          date: session.date,
          startTime: session.startTime,
          endTime: session.endTime,
          capacity: session.capacity,
          status: session.status,
          location: session.location
        },
        bookings,
        waitlist,
        stats
      }
    }
    
  } catch (error: any) {
    logger.error('Failed to get admin session info', { error: error.message, traceId })
    
    return {
      status: 500,
      body: { error: 'Failed to get session info' }
    }
  }
}
