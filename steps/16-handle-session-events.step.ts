import { EventConfig, Handlers } from 'motia'
import { z } from 'zod'

export const config: EventConfig = {
  type: 'event',
  name: 'HandleSessionEvents',
  description: 'Handle session creation and existence events',
  subscribes: ['session.created', 'session.exists'],
  emits: [],
  input: z.object({
    sessionId: z.string(),
    date: z.string(),
    status: z.string()
  }),
  flows: ['wake-surf-club']
}

export const handler: Handlers['HandleSessionEvents'] = async (input, { emit, logger, state, traceId }: any) => {
  const { sessionId, date, status } = input
  
  try {
    logger.info('Session event processed', {
      sessionId,
      date,
      status,
      traceId
    })
    
    // Log the processing completion
    logger.info('Session event processing completed', {
      sessionId,
      date,
      status,
      processedAt: new Date().toISOString()
    })
    
  } catch (error: any) {
    logger.error('Session event processing failed', {
      error: error.message,
      sessionId,
      traceId
    })
  }
}
