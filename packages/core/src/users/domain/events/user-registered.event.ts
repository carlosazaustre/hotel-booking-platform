import type { DomainEvent } from "../../../_shared/domain/domain-event";
import type { Email } from "../value-objects/email";
import type { UserId } from "../value-objects/user-id";

export class UserRegisteredDomainEvent implements DomainEvent {
  public readonly occurredOn: Date;

  constructor(
    public readonly userId: UserId,
    public readonly email: Email,
    public readonly userRole: string,
  ) {
    this.occurredOn = new Date();
  }

  eventName(): string {
    return "user.registered";
  }
  aggregateId(): string {
    return this.userId.value;
  }
}
