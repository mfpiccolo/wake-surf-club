import { ApiRouteConfig, Handlers } from 'motia'
import { z } from 'zod'
import { Session, Booking, Friend } from '../types/models'

export const config: ApiRouteConfig = {
  type: 'api',
  name: 'PublicSessionInfo',
  description: 'Get public session information for booking page',
  method: 'GET',
  path: '/api/session/next',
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
      roster: z.array(z.object({
        name: z.string(),
        phoneMasked: z.string()
      })),
      stats: z.object({
        confirmed: z.number(),
        available: z.number()
      })
    }),
    404: z.object({ error: z.string() }),
    500: z.object({ error: z.string() })
  },
  emits: [],
  flows: ['wake-surf-club']
}

export const handler = async (req: any, { emit, logger, state, traceId }: any) => {
  try {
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
    
    // Get all confirmed bookings for this session
    const allBookings = await state.get('bookings', 'list') || []
    const allFriends = await state.get('friends', 'list') || []
    
    const confirmedBookings = Object.values(allBookings).filter(
      (booking: any) => booking.sessionId === session.id && booking.status === 'confirmed'
    ) as Booking[]
    
    // Build roster (only confirmed bookings)
    const roster = confirmedBookings.map((booking: Booking) => {
      const friend = allFriends[booking.friendId] as Friend
      return {
        name: friend?.name || 'Friend',
        phoneMasked: booking.phoneE164.replace(/(\+\d{1,3})\d{3}(\d{3})\d{4}/, '$1***-***-$2')
      }
    })
    
    const stats = {
      confirmed: confirmedBookings.length,
      available: Math.max(0, session.capacity - confirmedBookings.length)
    }
    
    logger.info('Public session info retrieved', { 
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
        roster,
        stats
      }
    }
    
  } catch (error: any) {
    logger.error('Failed to get public session info', { error: error.message, traceId })
    
    return {
      status: 500,
      body: { error: 'Failed to get session info' }
    }
  }
}
