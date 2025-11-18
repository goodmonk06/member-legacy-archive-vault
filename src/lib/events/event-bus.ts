/**
 * Simple Event Bus for Domain Events
 *
 * Provides pub/sub mechanism for domain events within the application.
 * In production, this could be replaced with a message queue like Redis, RabbitMQ, or Kafka.
 */

import { logger } from '../logger';
import { AnyDomainEvent, DomainEvent } from './types';

export type EventHandler<T extends DomainEvent = AnyDomainEvent> = (
  event: T
) => Promise<void> | void;

class EventBus {
  private handlers: Map<string, Set<EventHandler>> = new Map();
  private globalHandlers: Set<EventHandler> = new Set();

  /**
   * Subscribe to a specific event type
   */
  on<T extends AnyDomainEvent>(
    eventType: T['type'],
    handler: EventHandler<T>
  ): () => void {
    if (!this.handlers.has(eventType)) {
      this.handlers.set(eventType, new Set());
    }

    this.handlers.get(eventType)!.add(handler as EventHandler);

    logger.debug({ eventType }, 'Event handler registered');

    // Return unsubscribe function
    return () => {
      this.handlers.get(eventType)?.delete(handler as EventHandler);
    };
  }

  /**
   * Subscribe to all events
   */
  onAny(handler: EventHandler): () => void {
    this.globalHandlers.add(handler);

    logger.debug('Global event handler registered');

    return () => {
      this.globalHandlers.delete(handler);
    };
  }

  /**
   * Emit an event
   */
  async emit<T extends AnyDomainEvent>(event: T): Promise<void> {
    logger.info(
      {
        type: event.type,
        timestamp: event.timestamp,
      },
      'Event emitted'
    );

    const eventHandlers = this.handlers.get(event.type) || new Set();
    const allHandlers = [...Array.from(eventHandlers), ...Array.from(this.globalHandlers)];

    // Execute all handlers in parallel
    const promises = allHandlers.map(async (handler) => {
      try {
        await handler(event);
      } catch (error) {
        logger.error(
          {
            error,
            eventType: event.type,
          },
          'Error in event handler'
        );
      }
    });

    await Promise.all(promises);
  }

  /**
   * Emit multiple events
   */
  async emitBatch(events: AnyDomainEvent[]): Promise<void> {
    await Promise.all(events.map((event) => this.emit(event)));
  }

  /**
   * Clear all handlers (useful for testing)
   */
  clear(): void {
    this.handlers.clear();
    this.globalHandlers.clear();
    logger.debug('Event bus cleared');
  }

  /**
   * Get handler count for an event type
   */
  getHandlerCount(eventType: string): number {
    return (this.handlers.get(eventType)?.size || 0) + this.globalHandlers.size;
  }
}

// Global singleton instance
export const eventBus = new EventBus();

/**
 * Convenience function to create an event with timestamp
 */
export function createEvent<T extends AnyDomainEvent>(
  type: T['type'],
  data: T['data'],
  metadata?: Record<string, any>
): T {
  return {
    type,
    data,
    timestamp: new Date(),
    metadata,
  } as T;
}
