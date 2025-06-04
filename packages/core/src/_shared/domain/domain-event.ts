/**
 * Base interface for all domain events in the system.
 * 
 * Domain events represent significant business occurrences that other parts
 * of the system may need to react to. They follow the Domain-Driven Design
 * pattern for capturing and handling side effects of domain operations.
 * 
 * @example
 * ```typescript
 * class UserRegisteredEvent implements DomainEvent {
 *   public readonly occurredOn: Date = new Date();
 *   
 *   constructor(private userId: string) {}
 *   
 *   eventName(): string {
 *     return "user.registered";
 *   }
 *   
 *   aggregateId(): string {
 *     return this.userId;
 *   }
 * }
 * ```
 */
export interface DomainEvent {
  /** The timestamp when this domain event occurred */
  occurredOn: Date;
  
  /**
   * Returns the name/type of this domain event.
   * Used for event routing and handling.
   * 
   * @returns A string identifier for the event type
   */
  eventName(): string;
  
  /**
   * Returns the ID of the aggregate root that generated this event.
   * Used for event sourcing and tracking.
   * 
   * @returns The unique identifier of the source aggregate
   */
  aggregateId(): string;
}
