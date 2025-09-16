import { ApiRouteConfig, Handlers } from 'motia'
import { z } from 'zod'
import { normalizePhone } from '../types/utils'

export const config: ApiRouteConfig = {
  type: 'api',
  name: 'SeedDemoData',
  description: 'Seed demo data for development',
  method: 'POST',
  path: '/admin/seed-demo',
  responseSchema: {
    200: z.object({
      message: z.string(),
      friendsCreated: z.number(),
      sessionCreated: z.boolean()
    }),
    500: z.object({ error: z.string() })
  },
  emits: ['friends.imported', 'session.created'],
  flows: ['wake-surf-club']
}

export const handler: Handlers['SeedDemoData'] = async (req, { logger, state, emit, traceId }) => {
  try {
    // Demo friends data
    const demoFriends = [
      { name: 'Alex Johnson', phone: '(555) 123-4567' },
      { name: 'Sarah Chen', phone: '(555) 234-5678' },
      { name: 'Mike Rodriguez', phone: '(555) 345-6789' },
      { name: 'Emma Wilson', phone: '(555) 456-7890' },
      { name: 'David Kim', phone: '(555) 567-8901' }
    ]

    let friendsCreated = 0
    const errors: any[] = []
    const friendsList: any[] = []

    // Create demo friends
    for (const friendData of demoFriends) {
      try {
        const friendId = crypto.randomUUID()
        const phoneE164 = normalizePhone(friendData.phone)
        
        const friend = {
          id: friendId,
          name: friendData.name,
          phone: friendData.phone,
          phoneE164,
          active: true,
          createdAt: new Date().toISOString()
        }

        // Store individual friend
        await state.set('friends', friendId, friend)
        await state.set('friendsByPhone', phoneE164, { friendId })
        
        // Add to friends list
        friendsList.push(friend)
        
        logger.info('Stored friend', { friendId, name: friend.name, phoneE164 })
        
        friendsCreated++
      } catch (error: any) {
        errors.push({
          name: friendData.name,
          phone: friendData.phone,
          error: error.message
        })
      }
    }

    // Store the complete friends list for easy retrieval
    await state.set('friends', 'list', friendsList)

    // Create next Tuesday session
    const nextTuesday = new Date()
    nextTuesday.setDate(nextTuesday.getDate() + (2 + 7 - nextTuesday.getDay()) % 7) // Next Tuesday
    nextTuesday.setHours(7, 0, 0, 0)

    const sessionId = crypto.randomUUID()
    const session = {
      id: sessionId,
      date: nextTuesday.toISOString().split('T')[0], // YYYY-MM-DD
      startTime: '07:00',
      endTime: '09:00',
      capacity: 3,
      status: 'active',
      location: 'Lake Tahoe - Emerald Bay',
      createdAt: new Date().toISOString()
    }

    await state.set('sessions', session.date, session)
    await state.set('nextSession', 'current', { sessionId })

    // Emit events
    await emit({
      topic: 'friends.imported',
      data: {
        imported: friendsCreated,
        errors
      }
    })

    await emit({
      topic: 'session.created',
      data: {
        sessionId,
        date: session.date,
        status: session.status
      }
    })

    logger.info('Demo data seeded successfully', { 
      friendsCreated, 
      sessionId,
      traceId 
    })

    return {
      status: 200,
      body: { 
        message: 'Demo data seeded successfully',
        friendsCreated,
        sessionCreated: true
      }
    }
  } catch (error: any) {
    logger.error('Failed to seed demo data', { 
      error: error.message, 
      traceId 
    })
    
    return {
      status: 500,
      body: { error: 'Failed to seed demo data' }
    }
  }
}
