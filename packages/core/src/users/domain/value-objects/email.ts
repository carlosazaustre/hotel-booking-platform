import type { ValidationError } from "../../../common/validation/validation-error";
import { EmailRequiredError, InvalidEmailError } from "../errors/invalid-email.error";

export class Email {
  private constructor(private readonly _value: string) {}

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

  get value(): string {
    return this._value;
  }

  equals(other: Email): boolean {
    return this._value === other.value;
  }

  toString(): string {
    return this._value;
  }
}
