import type { UserId } from "../value-objects/user-id";
import type { Email } from "../value-objects/email";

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
