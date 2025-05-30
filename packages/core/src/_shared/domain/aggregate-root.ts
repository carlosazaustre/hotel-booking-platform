import type { DomainEvent } from "./domain-event";

/**
 * Base class for all Aggregate Roots in the domain.
 * Provides domain event management functionality for eventual consistency
 * and communication between aggregates.
 */
export abstract class AggregateRoot {
  private domainEvents: DomainEvent[] = [];

  /**
   * Adds a domain event to the aggregate's internal event collection.
   * Events are stored until they are pulled and dispatched.
   * @param event - The domain event to be added
   */
  protected addDomainEvent(event: DomainEvent): void {
    this.domainEvents.push(event);
  }

  /**
   * Retrieves all pending domain events and clears the internal collection.
   * This method should be called by the infrastructure layer after
   * persisting the aggregate to dispatch events to event handlers.
   * @returns An array of pending domain events
   */
  pullDomainEvents(): DomainEvent[] {
    const events = this.domainEvents.slice();
    this.domainEvents = [];
    return events;
  }
}
