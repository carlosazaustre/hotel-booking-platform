import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import type { ValidationError } from "../../../common/validation/validation-error";
import { InvalidPasswordError } from "./../errors/invalid-password.error";

export class Password {
  private constructor(
    private readonly _value: string, // hash:salt format
  ) {}

  static create(password: string): Password | ValidationError[] {
    const errors: ValidationError[] = [];

    if (!Password.isValid(password)) {
      errors.push(new InvalidPasswordError());
    }
    if (errors.length > 0) return errors;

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

  getStoredValue(): string {
    return this._value;
  }

  private extractHashAndSalt(): { hash: string; salt: string } {
    const [hash, salt] = this._value.split(":");
    if (!hash || !salt) {
      throw new Error("Invalid password format");
    }
    return { hash, salt };
  }

  /**
   * Compares this password with another Password instance.
   * NOTE: This NOT verifies if represent the same plain password,
   * but if they are the same instance of stored password
   * @param other The Password instance to compare with.
   * @returns true if the passwords match, false otherwise.
   */
  equals(other: Password): boolean {
    if (!(other instanceof Password)) {
      return false;
    }

    return timingSafeEqual(Buffer.from(this.getStoredValue(), "hex"), Buffer.from(other.getStoredValue(), "hex"));
  }

  /**
   * Verifies if the provided plain password matches the hashed password.
   * Uses timingSafeEqual to prevent timing attacks.
   * @param plainPassword The plain password to verify.
   * @returns true if the passwords match, false otherwise.
   */
  verify(plainPassword: string): boolean {
    const { hash, salt } = this.extractHashAndSalt();
    const hashToCompare = Password.hashPassword(plainPassword, salt);

    return timingSafeEqual(Buffer.from(hashToCompare, "hex"), Buffer.from(hash, "hex"));
  }
}
