import { AggregateRoot } from "../../../_shared/domain/aggregate-root";
import { Either } from "../../../_shared/domain/either";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import { InvalidUserNameError } from "../errors/invalid-user-name.error";
import { InvalidUserRoleError } from "../errors/invalid-user-role.error";
import { UserRegisteredDomainEvent } from "../events/user-registered.event";
import type { Email } from "../value-objects/email";
import type { Password } from "../value-objects/password";
import { UserId } from "../value-objects/user-id";

/**
 * User entity representing a system user.
 * Rules:
 * 1. A user must have a unique ID.
 * 2. A user must have a valid name.
 * 3. A user must have a valid email.
 * 4. A user must have a valid password.
 * 5. A user can have a role (e.g., guest, admin).
 * 6. A user can be created with a name, email, password, and role.
 * 7. A user can be registered, emitting a UserRegisteredDomainEvent.
 * 8. A user can be compared for equality based on their ID.
 */

export type UserRole = "guest" | "admin";

export interface UserProps {
  id?: UserId; // Optional for creation, will be generated if not provided
  name: string;
  email: Email;
  password: Password;
  role: UserRole;
}

export class User extends AggregateRoot {
  constructor(
    public readonly id: UserId,
    public readonly name: string,
    public readonly email: Email,
    public readonly password: Password,
    public readonly role: UserRole,
  ) {
    super();
  }

  static create(props: UserProps): Either<ValidationError[], User> {
    const errors: ValidationError[] = [];

    if (!props.name || props.name.trim() === "") {
      errors.push(new InvalidUserNameError());
    }

    if (!["guest", "admin"].includes(props.role)) {
      errors.push(new InvalidUserRoleError());
    }

    if (errors.length > 0) {
      return Either.left(errors);
    }

    const userId = props.id || UserId.generate().getOrThrow();
    const user = new User(userId, props.name, props.email, props.password, props.role);

    user.addDomainEvent(new UserRegisteredDomainEvent(user.id, user.email, user.role));
    return Either.right(user);
  }

  equals(other: User): boolean {
    return this.id.equals(other.id);
  }

  toString(): string {
    return `User(${this.id.toString()}, ${this.name}, ${this.email.toString()}, ${this.role})`;
  }
}
