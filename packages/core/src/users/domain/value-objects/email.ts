import { Either } from "../../../_shared/domain/either";
import { ValueObject } from "../../../_shared/domain/value-object";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import { EmailRequiredError, InvalidEmailError } from "../errors/invalid-email.error";

export class Email extends ValueObject<string> {
  private constructor(value: string) {
    super(value);
  }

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
