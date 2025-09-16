import { EventConfig, Handlers } from 'motia'
import { z } from 'zod'

export const config: EventConfig = {
  type: 'event',
  name: 'HandleFriendsImport',
  description: 'Handle friends import events for logging and notifications',
  subscribes: ['friends.imported'],
  emits: ['friends.processed'],
  input: z.object({
    imported: z.number(),
    errors: z.array(z.object({
      name: z.string(),
      phone: z.string(),
      error: z.string()
    }))
  }),
  flows: ['wake-surf-club']
}

export const handler: Handlers['HandleFriendsImport'] = async (input, { emit, logger, state, traceId }) => {
  const { imported, errors } = input
  
  try {
    logger.info('Friends import processed', {
      imported,
      errorCount: errors.length,
      traceId
    })
    
    // Log any import errors
    if (errors.length > 0) {
      logger.warn('Friends import had errors', {
        errors,
        traceId
      })
    }
    
    // Emit processed event for logging/auditing
    await emit({
      topic: 'friends.processed',
      data: {
        imported,
        errorCount: errors.length,
        processedAt: new Date().toISOString()
      }
    })
    
  } catch (error: any) {
    logger.error('Friends import processing failed', {
      error: error.message,
      traceId
    })
  }
}
