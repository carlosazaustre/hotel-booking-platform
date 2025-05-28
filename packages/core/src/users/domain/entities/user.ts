import type { UserId } from "../../../shared/value-objects/id";
import type { Email } from "../value-objects/email";
import type { Password } from "../value-objects/password";
import { InvalidUserNameError } from "../errors/invalid-user-name.error";
import { InvalidUserRoleError } from "../errors/invalid-user-role.error";
import type { ValidationError } from "../../../shared/validation/validation-error";
import { UserRegisteredDomainEvent } from "../events/user-registered.event";

export type UserRole = "guest" | "admin";

export interface UserProps {
  id: UserId;
  name: string;
  email: Email;
  password: Password;
  role: UserRole;
}

export class User {
  // biome-ignore lint/suspicious/noExplicitAny: <Reason: in a big project, domain events should be specific types>
  private domainEvents: any[] = [];

  constructor(
    public readonly id: UserId,
    public readonly name: string,
    public readonly email: Email,
    public readonly password: Password,
    public readonly role: UserRole,
  ) {}

  static create(props: UserProps): User | ValidationError[] {
    const errors: ValidationError[] = [];

    if (!props.name || props.name.trim() === "") {
      errors.push(new InvalidUserNameError());
    }

    if (!["guest", "admin"].includes(props.role)) {
      errors.push(new InvalidUserRoleError());
    }

    if (errors.length > 0) return errors;

    const user = new User(props.id, props.name, props.email, props.password, props.role);

    user.addDomainEvent(new UserRegisteredDomainEvent(user.id, user.email, user.role));
    return user;
  }

  // biome-ignore lint/suspicious/noExplicitAny: <Reason: in a big project, domain events should be specific types>
  private addDomainEvent(event: any): void {
    this.domainEvents.push(event);
  }

  // biome-ignore lint/suspicious/noExplicitAny: <Reason: in a big project, domain events should be specific types>
  public pullDomainEvents(): any[] {
    const events = [...this.domainEvents];
    this.domainEvents = [];
    return events;
  }

  equals(other: User): boolean {
    return this.id.equals(other.id);
  }

  toString(): string {
    return `User(${this.id.toString()}, ${this.name}, ${this.email.toString()}, ${this.role})`;
  }
}
