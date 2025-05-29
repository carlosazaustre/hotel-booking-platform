import { randomBytes, scryptSync } from "node:crypto";
import { ValueObject } from "../../../shared/domain/value-object";
import type { ValidationError } from "../../../shared/validation/validation-error";
import { InvalidPasswordError } from "../errors/invalid-password.error";

export class Password extends ValueObject<string> {
  private constructor(value: string) {
    super(value);
  }

  static create(password: string): Password | ValidationError[] {
    const errors: ValidationError[] = [];

    if (!Password.isValid(password)) {
      errors.push(new InvalidPasswordError());
      return errors;
    }

    const salt = randomBytes(16).toString("hex");
    const hash = Password.hashPassword(password, salt);

    return new Password(`${hash}:${salt}`);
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
    const compareHash = Password.hashPassword(plainPassword, salt);
    return hash === compareHash;
  }

  getStoredValue(): string {
    return this._value; // Returns the stored value in "hash:salt" format
  }

  // Override equals to prevent comparison of hashed passwords
  equals(other: Password): boolean {
    // Passwords should not be compared directly
    throw new Error("Passwords cannot be compared directly. Use verify() method instead.");
  }

  // Override toString to prevent accidental exposure of password hash
  toString(): string {
    return "[PROTECTED]";
  }
}
