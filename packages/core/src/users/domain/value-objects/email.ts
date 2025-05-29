import { ValueObject } from "../../../shared/domain/value-object";
import type { ValidationError } from "../../../shared/validation/validation-error";
import { EmailRequiredError, InvalidEmailError } from "../errors/invalid-email.error";

export class Email extends ValueObject<string> {
  private constructor(value: string) {
    super(value);
  }

  static create(email: string): Email | ValidationError[] {
    const errors: ValidationError[] = [];

    if (!email || typeof email !== "string") {
      errors.push(new EmailRequiredError());
    }

    const normalizedEmail = email.trim().toLowerCase();
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(normalizedEmail)) {
      errors.push(new InvalidEmailError());
    }

    if (errors.length > 0) {
      return errors;
    }

    return new Email(normalizedEmail);
  }
}
