import { ApiRouteConfig, Handlers } from 'motia'
import { z } from 'zod'
import { verifyHostToken } from '../types/utils'

export const config: ApiRouteConfig = {
  type: 'api',
  name: 'AdminSendInvites',
  description: 'Manually trigger invite SMS blast',
  method: 'POST',
  path: '/admin/invite/send',
  responseSchema: {
    200: z.object({
      message: z.string(),
      friendCount: z.number()
    }),
    401: z.object({ error: z.string() }),
    500: z.object({ error: z.string() })
  },
  emits: ['invite.manual.trigger'],
  flows: ['wake-surf-club']
}

export const handler: Handlers['AdminSendInvites'] = async (req, { emit, logger, state, traceId }) => {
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
    
    // Get active friends count
    const allFriends = await state.get('friends', '*')
    const activeFriends = Object.values(allFriends).filter(
      (friend: any) => friend.active === true
    )
    
    // Trigger the invite blast manually
    await emit({
      topic: 'invite.manual.trigger',
      data: {
        triggeredBy: 'admin',
        triggeredAt: new Date().toISOString()
      }
    })
    
    logger.info('Manual invite blast triggered by admin', { 
      friendCount: activeFriends.length,
      traceId 
    })
    
    
    return {
      status: 200,
      body: {
        message: 'Invite blast triggered successfully',
        friendCount: activeFriends.length
      }
    }
    
  } catch (error: any) {
    logger.error('Failed to trigger manual invite blast', { error: error.message, traceId })
    
    return {
      status: 500,
      body: { error: 'Failed to trigger invite blast' }
    }
  }
}
