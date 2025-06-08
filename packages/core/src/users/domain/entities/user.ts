import { ProviderId } from "@/auth/domain/value-objects/provider-id";
import { AggregateRoot } from "@/shared/domain/aggregate-root";
import { Either } from "@/shared/domain/either";
import type { ValidationError } from "@/shared/validation/validation-error";
import { InvalidUserNameError } from "../errors/invalid-user-name.error";
import { InvalidUserRoleError } from "../errors/invalid-user-role.error";
import { UserRegisteredDomainEvent } from "../events/user-registered.event";
import { Email } from "../value-objects/email";
import { UserId } from "../value-objects/user-id";

/**
 * User entity representing a system user profile.
 *
 * NOTE: Authentication is now handled by the auth module.
 * This entity only manages user profile data and roles.
 *
 * Rules:
 * 1. A user must have a unique ID.
 * 2. A user must have a valid name.
 * 3. A user must have a valid email.
 * 4. A user can have a role (e.g., guest, admin).
 * 5. A user can be created with a name, email, and role.
 * 6. A user can be registered, emitting a UserRegisteredDomainEvent.
 * 7. A user can be compared for equality based on their ID.
 */

export type UserRole = "guest" | "admin";

export interface UserProps {
  id?: UserId; // Optional for creation, will be generated if not provided
  providerId?: ProviderId; // Optional - external auth provider's user ID
  name: string;
  email: Email;
  role: UserRole;
}

export interface UserPrimitiveProps {
  id?: string; // Optional for creation, will be generated if not provided
  providerId?: string; // Optional - external auth provider's user ID
  name: string;
  email: string;
  role: UserRole;
}

export class User extends AggregateRoot {
  constructor(
    public readonly id: UserId,
    public readonly name: string,
    public readonly email: Email,
    public readonly role: UserRole,
    public readonly providerId?: ProviderId,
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
    const user = new User(userId, props.name, props.email, props.role, props.providerId);

    user.addDomainEvent(new UserRegisteredDomainEvent(user.id, user.email, user.role));
    return Either.right(user);
  }

  static createFromPrimitives(props: UserPrimitiveProps): Either<ValidationError[], User> {
    const errors: ValidationError[] = [];

    if (!props.name || props.name.trim() === "") {
      errors.push(new InvalidUserNameError());
    }

    if (!["guest", "admin"].includes(props.role)) {
      errors.push(new InvalidUserRoleError());
    }

    // Create value objects from primitive data
    const userIdResult = props.id ? UserId.generate(props.id) : UserId.generate();
    if (userIdResult.isLeft()) {
      errors.push(userIdResult.getLeft());
    }

    const emailResult = Email.create(props.email);
    if (emailResult.isLeft()) {
      errors.push(emailResult.getLeft());
    }

    const providerIdResult = props.providerId 
      ? ProviderId.create(props.providerId)
      : Either.right(undefined);
    if (providerIdResult.isLeft()) {
      errors.push(providerIdResult.getLeft() as ValidationError);
    }

    if (errors.length > 0) {
      return Either.left(errors);
    }

    const userId = userIdResult.getRight();
    const email = emailResult.getRight();
    const providerId = providerIdResult.getRight();
    const user = new User(userId, props.name, email, props.role, providerId);

    user.addDomainEvent(new UserRegisteredDomainEvent(user.id, user.email, user.role));
    return Either.right(user);
  }

  equals(other: User): boolean {
    return this.id.equals(other.id);
  }

  toString(): string {
    const providerIdStr = this.providerId ? `, ${this.providerId.toString()}` : "";
    return `User(${this.id.toString()}, ${this.name}, ${this.email.toString()}, ${this.role}${providerIdStr})`;
  }
}
