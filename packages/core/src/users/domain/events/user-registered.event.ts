import type { Email } from "../value-objects/email";
import type { UserId } from "../value-objects/user-id";

export class UserRegisteredDomainEvent {
  readonly occurredAt: Date;

  constructor(
    public readonly userId: UserId,
    public readonly email: Email,
    public readonly userRole: string,
  ) {
    this.occurredAt = new Date();
  }
}
