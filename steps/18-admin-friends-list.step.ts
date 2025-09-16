import { ApiRouteConfig, Handlers } from 'motia'
import { z } from 'zod'

export const config: ApiRouteConfig = {
  type: 'api',
  name: 'AdminFriendsList',
  description: 'Get list of all friends for admin panel',
  method: 'GET',
  path: '/api/admin/friends',
  responseSchema: {
    200: z.object({
      friends: z.array(z.object({
        id: z.string(),
        name: z.string(),
        phone: z.string(),
        phoneE164: z.string(),
        active: z.boolean(),
        createdAt: z.string()
      }))
    }),
    500: z.object({ error: z.string() })
  },
  emits: [],
  flows: ['wake-surf-club']
}

export const handler: Handlers['AdminFriendsList'] = async (req, { logger, state, traceId }) => {
  try {
    // Get all friends from state
    const friendsData = await state.getAll('friends')
    const friends = Object.values(friendsData || {}) as any[]
    
    // Transform for admin display
    const friendsList = friends.map(friend => ({
      id: friend.id,
      name: friend.name,
      phone: friend.phone,
      phoneE164: friend.phoneE164,
      active: friend.active !== false, // Default to true if not set
      createdAt: friend.createdAt || new Date().toISOString()
    }))

    logger.info('Retrieved friends list for admin', { 
      count: friendsList.length, 
      traceId 
    })

    return {
      status: 200,
      body: { friends: friendsList }
    }
  } catch (error: any) {
    logger.error('Failed to retrieve friends list', { 
      error: error.message, 
      traceId 
    })
    
    return {
      status: 500,
      body: { error: 'Failed to retrieve friends list' }
    }
  }
}
