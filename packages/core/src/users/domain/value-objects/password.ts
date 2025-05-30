import { randomBytes, scryptSync } from "node:crypto";
import { Either } from "../../../_shared/domain/either";
import { ValueObject } from "../../../_shared/domain/value-object";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import { InvalidPasswordError } from "../errors/invalid-password.error";

export class Password extends ValueObject<string> {
  private constructor(value: string) {
    super(value);
  }

  static create(password: string): Either<ValidationError, Password> {
    if (!Password.isValid(password)) {
      return Either.left(new InvalidPasswordError());
    }

    const salt = randomBytes(16).toString("hex");
    const hash = Password.hashPassword(password, salt);

    return Either.right(new Password(`${hash}:${salt}`));
  }

  static fromStoredValue(storedValue: string): Password {
    if (!storedValue.includes(":")) {
      throw new Error("Invalid stored password format");
    }
    return new Password(storedValue);
  }

  static isValid(password: string): boolean {
    const regExp = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    return regExp.test(password);
  }

  static hashPassword(password: string, salt: string): string {
    return scryptSync(password, salt, 64).toString("hex");
  }

  verify(plainPassword: string): boolean {
    const [hash, salt] = this._value.split(":");
    const hashToVerify = Password.hashPassword(plainPassword, salt);
    return hash === hashToVerify;
  }

  get value(): string {
    // Return a placeholder for security reasons
    return "[PROTECTED]";
  }

  // Used to store in persistence layers
  getStoredValue(): string {
    return this._value;
  }

  equals(_other: ValueObject<string>): boolean {
    throw new Error("Passwords cannot be compared directly. Use verify() method instead.");
  }

  toString(): string {
    return "[PROTECTED]"; // Do not expose the actual password value
  }
}
