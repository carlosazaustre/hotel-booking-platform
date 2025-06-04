import { randomBytes, scryptSync } from "node:crypto";
import { Either } from "../../../_shared/domain/either";
import { ValueObject } from "../../../_shared/domain/value-object";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import { InvalidPasswordError } from "../errors/invalid-password.error";

/**
 * Represents a user password as a secure value object.
 * 
 * Rules:
 * - Must be at least 8 characters long
 * - Must contain at least one lowercase letter
 * - Must contain at least one uppercase letter  
 * - Must contain at least one digit
 * - Automatically hashed with salt on creation
 * - Provides secure verification without exposing the actual password
 * 
 * @example
 * ```typescript
 * const password = Password.create("MySecure123");
 * if (password.isRight()) {
 *   const validPassword = password.getRight();
 *   console.log(validPassword.verify("MySecure123")); // true
 *   console.log(validPassword.verify("wrong")); // false
 * }
 * ```
 */
export class Password extends ValueObject<string> {
  private constructor(value: string) {
    super(value);
  }

  /**
   * Creates a new Password instance with validation and secure hashing.
   * 
   * @param password - The plain text password to validate and hash
   * @returns Either a ValidationError or a valid Password instance
   * 
   * @example
   * ```typescript
   * const password = Password.create("SecurePass123");
   * if (password.isRight()) {
   *   const validPassword = password.getRight();
   *   // Password is automatically hashed and salted
   * }
   * ```
   */
  static create(password: string): Either<ValidationError, Password> {
    if (!Password.isValid(password)) {
      return Either.left(new InvalidPasswordError());
    }

    const salt = randomBytes(16).toString("hex");
    const hash = Password.hashPassword(password, salt);

    return Either.right(new Password(`${hash}:${salt}`));
  }

  /**
   * Creates a Password instance from a stored hash value.
   * 
   * @param storedValue - The stored hash:salt string from persistence layer
   * @returns A Password instance for verification purposes
   * 
   * @example
   * ```typescript
   * const storedPassword = Password.fromStoredValue("hash123:salt456");
   * console.log(storedPassword.verify("plainPassword"));
   * ```
   */
  static fromStoredValue(storedValue: string): Password {
    if (!storedValue.includes(":")) {
      throw new Error("Invalid stored password format");
    }
    return new Password(storedValue);
  }

  /**
   * Validates if a password meets the security requirements.
   * 
   * @param password - The plain text password to validate
   * @returns True if password meets all requirements
   * 
   * Requirements:
   * - At least 8 characters long
   * - Contains at least one lowercase letter
   * - Contains at least one uppercase letter
   * - Contains at least one digit
   */
  static isValid(password: string): boolean {
    const regExp = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    return regExp.test(password);
  }

  static hashPassword(password: string, salt: string): string {
    return scryptSync(password, salt, 64).toString("hex");
  }

  /**
   * Verifies a plain text password against this password's hash.
   * 
   * @param plainPassword - The plain text password to verify
   * @returns True if the password matches this hashed password
   * 
   * @example
   * ```typescript
   * const password = Password.create("MySecret123").getRight();
   * console.log(password.verify("MySecret123")); // true
   * console.log(password.verify("WrongPassword")); // false
   * ```
   */
  verify(plainPassword: string): boolean {
    const [hash, salt] = this._value.split(":");
    const hashToVerify = Password.hashPassword(plainPassword, salt);
    return hash === hashToVerify;
  }

  /**
   * Returns a protected placeholder instead of the actual password value.
   * The actual password hash should never be exposed.
   * 
   * @returns A string placeholder "[PROTECTED]" for security
   */
  get value(): string {
    // Return a placeholder for security reasons
    return "[PROTECTED]";
  }

  /**
   * Returns the stored hash:salt value for persistence layers.
   * 
   * @returns The hash:salt string that can be stored in database
   * 
   * @example
   * ```typescript
   * const password = Password.create("Secret123").getRight();
   * const storedValue = password.getStoredValue(); // For database storage
   * ```
   */
  getStoredValue(): string {
    return this._value;
  }

  /**
   * Prevents direct password comparison for security reasons.
   * Use verify() method instead to check password validity.
   * 
   * @param _other - The other value object (ignored)
   * @throws Error indicating passwords cannot be compared directly
   */
  equals(_other: ValueObject<string>): boolean {
    throw new Error("Passwords cannot be compared directly. Use verify() method instead.");
  }

  /**
   * Returns a protected string representation.
   * Never exposes the actual password or hash for security.
   * 
   * @returns A string placeholder "[PROTECTED]" for security
   */
  toString(): string {
    return "[PROTECTED]"; // Do not expose the actual password value
  }
}
