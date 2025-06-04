import type { DomainEvent } from "../../../_shared/domain/domain-event";
import type { Email } from "../value-objects/email";
import type { UserId } from "../value-objects/user-id";

/**
 * Domain event fired when a new user is registered in the system.
 * 
 * This event contains the essential information about the newly registered user
 * and can be used by other bounded contexts or event handlers to react to
 * user registration (e.g., sending welcome emails, setting up user profiles).
 * 
 * @example
 * ```typescript
 * const event = new UserRegisteredDomainEvent(userId, email, "guest");
 * console.log(event.eventName()); // "user.registered"
 * console.log(event.aggregateId()); // user ID value
 * ```
 */
export class UserRegisteredDomainEvent implements DomainEvent {
  /** The timestamp when this event occurred */
  public readonly occurredOn: Date;

  constructor(
    /** The unique identifier of the registered user */
    public readonly userId: UserId,
    /** The email address of the registered user */
    public readonly email: Email,
    /** The role assigned to the user (e.g., "guest", "admin") */
    public readonly userRole: string,
  ) {
    this.occurredOn = new Date();
  }

  /**
   * Returns the name of this domain event.
   * 
   * @returns The event name "user.registered"
   */
  eventName(): string {
    return "user.registered";
  }

  /**
   * Returns the ID of the aggregate that generated this event.
   * 
   * @returns The user ID as a string
   */
  aggregateId(): string {
    return this.userId.value;
  }
}
