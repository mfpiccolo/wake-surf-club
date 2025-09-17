import { ApiRouteConfig, Handlers } from 'motia'
import { z } from 'zod'
import { Session, Booking, SessionInfo } from '../types/models'

export const config: ApiRouteConfig = {
  type: 'api',
  name: 'AdminSessionsList',
  description: 'Get all sessions for admin panel',
  method: 'GET',
  path: '/admin/sessions',
  responseSchema: {
    200: z.object({
      sessions: z.array(z.object({
        session: z.object({
          id: z.string(),
          date: z.string(),
          startTime: z.string(),
          endTime: z.string(),
          capacity: z.number(),
          status: z.enum(['draft', 'published', 'closed']),
          location: z.string().nullable(),
          createdAt: z.string()
        }),
        bookings: z.array(z.object({
          id: z.string(),
          friendName: z.string(),
          phoneMasked: z.string(),
          status: z.enum(['confirmed', 'canceled', 'waitlisted']),
          createdAt: z.string(),
          canceledAt: z.string().optional()
        }))
      }))
    }),
    500: z.object({ error: z.string() })
  },
  emits: [],
  flows: ['wake-surf-club']
}

export const handler: Handlers['AdminSessionsList'] = async (req, { logger, state, traceId }) => {
  try {
    logger.info('AdminSessionsList Starting sessions list retrieval', { traceId })

    // Since Motia doesn't have state.keys(), we'll check a reasonable date range
    // Check the next 60 days for any sessions
    const sessions: SessionInfo[] = []
    
    const today = new Date()
    for (let i = 0; i < 60; i++) {
      const checkDate = new Date(today)
      checkDate.setDate(today.getDate() + i)
      const dateStr = checkDate.toISOString().split('T')[0]
      
      const session = await state.get('sessions', dateStr) as Session
      
      if (session && typeof session === 'object' && 'id' in session) {
        // Get bookings for this session
        const allBookings = await state.get('bookings', '*') || []
        const allFriends = await state.get('friends', '*') || []
        
        const sessionBookings = Object.values(allBookings).filter(
          (booking: any) => booking.sessionId === session.id
        ) as Booking[]
        
        // Create SessionInfo object
        const sessionInfo: SessionInfo = {
          session: session,
          bookings: sessionBookings
        }

        sessions.push(sessionInfo)
      }
    }

    // Sort sessions by date (newest first)
    sessions.sort((a, b) => new Date(b.session.date).getTime() - new Date(a.session.date).getTime())

    logger.info('AdminSessionsList Retrieved sessions list for admin', { 
      traceId,
      count: sessions.length,
      sessionsList: sessions.map(s => ({
        id: s.session.id,
        date: s.session.date,
        status: s.session.status,
        bookingsCount: s.bookings.length
      }))
    })

    return {
      status: 200,
      body: { sessions }
    }

  } catch (error) {
    logger.error('AdminSessionsList Failed to retrieve sessions list', { 
      error: error.message, 
      traceId 
    })
    return {
      status: 500,
      body: { error: 'Failed to retrieve sessions list' }
    }
  }
}
