import { User } from "./../entities/user";
import type { UserId } from "../../../shared/value-objects/id";
import type { Email } from "../value-objects/email";

export class UserRegisteredDomainEvent {
  readonly occurredAt: Date;

  constructor(
    public readonly userId: UserId,
    public readonly email: Email,
    public readonly UserRole: string,
  ) {
    this.occurredAt = new Date();
  }
}
