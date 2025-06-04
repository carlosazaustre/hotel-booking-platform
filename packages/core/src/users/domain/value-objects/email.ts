import { Either } from "../../../_shared/domain/either";
import { ValueObject } from "../../../_shared/domain/value-object";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import { EmailRequiredError, InvalidEmailError } from "../errors/invalid-email.error";

/**
 * Represents an email address as a value object.
 * 
 * Rules:
 * - Must be a valid email format (basic regex validation)
 * - Automatically normalized to lowercase and trimmed
 * - Required field (cannot be empty or null)
 * 
 * @example
 * ```typescript
 * const email = Email.create("User@Example.COM");
 * if (email.isRight()) {
 *   console.log(email.getRight().value); // "user@example.com"
 * }
 * ```
 */
export class Email extends ValueObject<string> {
  private constructor(value: string) {
    super(value);
  }

  /**
   * Creates a new Email instance with validation and normalization.
   * 
   * @param email - The email address as a string
   * @returns Either a ValidationError or a valid Email instance
   * 
   * @example
   * ```typescript
   * const email = Email.create("john.doe@company.com");
   * if (email.isRight()) {
   *   console.log('Valid email:', email.getRight().value);
   * }
   * ```
   */
  static create(email: string): Either<ValidationError, Email> {
    if (!email || typeof email !== "string") {
      return Either.left(new EmailRequiredError());
    }

    const normalizedEmail = email.trim().toLowerCase();
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(normalizedEmail)) {
      return Either.left(new InvalidEmailError());
    }

    return Either.right(new Email(normalizedEmail));
  }
}
