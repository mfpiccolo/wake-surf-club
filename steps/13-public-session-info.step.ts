import { ApiRouteConfig, Handlers } from 'motia'
import { z } from 'zod'
import { Session, Booking, Friend } from '../types/models'

export const config: ApiRouteConfig = {
  type: 'api',
  name: 'PublicSessionInfo',
  description: 'Get all public session information for booking page',
  method: 'GET',
  path: '/api/sessions',
  responseSchema: {
    200: z.object({
      sessions: z.array(z.object({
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
      }))
    }),
    500: z.object({ error: z.string() })
  },
  emits: [],
  flows: ['wake-surf-club']
}

export const handler = async (req: any, { emit, logger, state, traceId }: any) => {
  try {
    logger.info('PublicSessionsInfo Starting sessions retrieval', { traceId })

    // Check the next 60 days for any published sessions
    const sessionsInfo: any[] = []
    
    const today = new Date()
    for (let i = 0; i < 60; i++) {
      const checkDate = new Date(today)
      checkDate.setDate(today.getDate() + i)
      const dateStr = checkDate.toISOString().split('T')[0]
      
      const session = await state.get('sessions', dateStr) as Session
      
      if (session && typeof session === 'object' && 'id' in session && session.status === 'published') {
        // Get all confirmed bookings for this session
        const allBookings = await state.get('bookings', '*') || []
        const allFriends = await state.get('friends', '*') || []
        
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
        
        sessionsInfo.push({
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
        })
      }
    }

    // Sort sessions by date (earliest first)
    sessionsInfo.sort((a, b) => new Date(a.session.date).getTime() - new Date(b.session.date).getTime())
    
    logger.info('Public sessions info retrieved', { 
      sessionCount: sessionsInfo.length,
      traceId 
    })
    
    return {
      status: 200,
      body: {
        sessions: sessionsInfo
      }
    }
    
  } catch (error: any) {
    logger.error('Failed to get public sessions info', { error: error.message, traceId })
    
    return {
      status: 500,
      body: { error: 'Failed to get sessions info' }
    }
  }
}
