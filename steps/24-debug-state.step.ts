import { ApiRouteConfig, Handlers } from 'motia'
import { z } from 'zod'

export const config: ApiRouteConfig = {
  type: 'api',
  name: 'DebugState',
  description: 'Debug state storage',
  method: 'GET',
  path: '/api/debug/state',
  responseSchema: {
    200: z.object({
      bookings: z.any(),
      friends: z.any()
    })
  },
  emits: [],
  flows: ['wake-surf-club']
}

export const handler: Handlers['DebugState'] = async (req, { logger, state, traceId }) => {
  try {
    const allBookings = await state.get('bookings', '*') || {}
    const allFriends = await state.get('friends', '*') || {}
    
    logger.info('Debug state retrieved', { 
      bookingsCount: Object.keys(allBookings).length,
      friendsCount: Object.keys(allFriends).length,
      traceId 
    })
    
    return {
      status: 200,
      body: {
        bookings: allBookings,
        friends: allFriends
      }
    }
    
  } catch (error: any) {
    logger.error('Debug state failed', { error: error.message, traceId })
    
    return {
      status: 500,
      body: { error: 'Debug failed' }
    }
  }
}
