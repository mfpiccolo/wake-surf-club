import { EventConfig, Handlers } from 'motia'
import { z } from 'zod'
import { Friend, Session } from '../types/models'
import { createSignedToken } from '../types/utils'

export const config: EventConfig = {
  type: 'event',
  name: 'ManualInviteTrigger',
  description: 'Handle manual invite trigger from admin',
  subscribes: ['invite.manual.trigger'],
  emits: ['sms.send', 'invite.sent', 'invite.failed'],
  input: z.object({
    triggeredBy: z.string(),
    triggeredAt: z.string()
  }),
  flows: ['wake-surf-club']
}

export const handler: Handlers['ManualInviteTrigger'] = async (input, { emit, logger, state, traceId }) => {
  try {
    const secret = process.env.HOST_SIGNING_SECRET
    const appUrl = process.env.PUBLIC_APP_URL || 'http://localhost:3000'
    
    if (!secret) {
      throw new Error('Host signing secret not configured')
    }
    
    // Get the next Tuesday session
    const nextTuesdayDate = new Date()
    nextTuesdayDate.setDate(nextTuesdayDate.getDate() + (2 - nextTuesdayDate.getDay() + 7) % 7) // Next Tuesday
    const dateStr = nextTuesdayDate.toISOString().split('T')[0]
    
    const session = await state.get('sessions', dateStr) as Session
    if (!session) {
      logger.warn('No session found for next Tuesday', { date: dateStr, traceId })
      return
    }
    
    if (session.status !== 'published') {
      logger.warn('Session is not published', { sessionId: session.id, status: session.status, traceId })
      return
    }
    
    // Get all active friends
    const allFriends = await state.getAll('friends')
    const activeFriends = Object.values(allFriends).filter(
      (friend: any) => friend.active === true
    ) as Friend[]
    
    logger.info('Sending manual invites to active friends', { 
      friendCount: activeFriends.length, 
      sessionId: session.id,
      triggeredBy: input.triggeredBy,
      traceId 
    })
    
    // Send invites to each friend
    for (const friend of activeFriends) {
      try {
        // Create signed booking link
        const bookingToken = createSignedToken(session.id, friend.phoneE164, secret)
        const bookingUrl = `${appUrl}/book?token=${bookingToken}`
        
        // Create SMS message
        const message = `Tuesday Surf Club is on! 7–9am. Book your spot: ${bookingUrl}`
        
        // Send SMS
        await emit({
          topic: 'sms.send',
          data: {
            to: friend.phoneE164,
            body: message,
            type: 'invite',
            dedupeKey: `manual_invite_${session.id}_${friend.id}`
          }
        })
        
        logger.info('Manual invite sent to friend', { 
          friendId: friend.id, 
          friendName: friend.name, 
          phone: friend.phoneE164,
          traceId 
        })
        
        await emit({
          topic: 'invite.sent',
          data: {
            friendId: friend.id,
            friendName: friend.name,
            phoneE164: friend.phoneE164,
            sessionId: session.id,
            sentAt: new Date().toISOString(),
            triggeredBy: input.triggeredBy
          }
        })
        
      } catch (error: any) {
        logger.error('Failed to send manual invite to friend', { 
          friendId: friend.id, 
          error: error.message,
          traceId 
        })
        
        await emit({
          topic: 'invite.failed',
          data: {
            friendId: friend.id,
            friendName: friend.name,
            phoneE164: friend.phoneE164,
            sessionId: session.id,
            error: error.message,
            failedAt: new Date().toISOString(),
            triggeredBy: input.triggeredBy
          }
        })
      }
    }
    
    logger.info('Manual invite blast completed', { 
      totalFriends: activeFriends.length,
      sessionId: session.id,
      triggeredBy: input.triggeredBy,
      traceId 
    })
    
  } catch (error: any) {
    logger.error('Manual invite blast failed', { error: error.message, traceId })
  }
}
