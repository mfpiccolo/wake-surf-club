import { CronConfig, Handlers } from 'motia'
import { Session } from '../types/models'
import { getNextTuesday } from '../types/utils'

export const config: CronConfig = {
  type: 'cron',
  name: 'SeedNextTuesdaySession',
  description: 'Create the next Tuesday session if it does not exist',
  cron: '0 12 * * FRI', // Every Friday at 12:00 PM
  emits: ['session.created', 'session.exists'],
  flows: ['wake-surf-club']
}

export const handler: Handlers['SeedNextTuesdaySession'] = async ({ emit, logger, state, traceId }) => {
  try {
    const nextTuesdayDate = getNextTuesday()
    
    // Check if session already exists
    const existingSession = await state.get('sessions', nextTuesdayDate)
    
    if (existingSession) {
      logger.info('Next Tuesday session already exists', { 
        sessionId: existingSession.id, 
        date: nextTuesdayDate,
        traceId 
      })
      
      await emit({
        topic: 'session.exists',
        data: {
          sessionId: existingSession.id,
          date: nextTuesdayDate,
          status: existingSession.status
        }
      })
      
      return
    }
    
    // Create new session
    const sessionId = crypto.randomUUID()
    const newSession: Session = {
      id: sessionId,
      date: nextTuesdayDate,
      startTime: '07:00',
      endTime: '09:00',
      capacity: 3,
      status: 'published',
      location: null,
      createdAt: new Date().toISOString()
    }
    
    // Store the session
    await state.set('sessions', nextTuesdayDate, newSession)
    
    // Also store by session ID for easy lookup
    await state.set('sessions', sessionId, newSession)
    
    logger.info('Next Tuesday session created', { 
      sessionId, 
      date: nextTuesdayDate,
      traceId 
    })
    
    await emit({
      topic: 'session.created',
      data: {
        sessionId,
        date: nextTuesdayDate,
        startTime: newSession.startTime,
        endTime: newSession.endTime,
        capacity: newSession.capacity,
        status: newSession.status
      }
    })
    
  } catch (error: any) {
    logger.error('Failed to seed next Tuesday session', { 
      error: error.message,
      traceId 
    })
    
    await emit({
      topic: 'session.seed.failed',
      data: {
        error: error.message,
        failedAt: new Date().toISOString()
      }
    })
  }
}
