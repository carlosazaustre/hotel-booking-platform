import { Either } from "../../../_shared/domain/either";
import { ValueObject } from "../../../_shared/domain/value-object";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import { InvalidAuthTokenError } from "../errors/invalid-auth-token.error";

/**
 * AuthToken value object representing an authentication token.
 * Encapsulates validation and token operations.
 */
export class AuthToken extends ValueObject<string> {
  private constructor(value: string) {
    super(value);
  }

  /**
   * Creates an AuthToken from a token string
   * @param token Raw token string
   * @returns Either validation error or valid AuthToken
   */
  static create(token: string): Either<ValidationError, AuthToken> {
    if (!AuthToken.isValid(token)) {
      return Either.left(new InvalidAuthTokenError());
    }

    return Either.right(new AuthToken(token));
  }

  /**
   * Validates if the token format is acceptable
   * @param token Token string to validate
   * @returns true if valid format
   */
  private static isValid(token: string): boolean {
    if (!token || typeof token !== "string") {
      return false;
    }

    // Basic validation: non-empty, reasonable length
    const trimmed = token.trim();
    return trimmed.length > 0 && trimmed.length <= 2048;
  }

  /**
   * Returns the raw token value
   */
  get token(): string {
    return this._value;
  }

  /**
   * Checks if token appears to be a JWT (basic format check)
   */
  isJWT(): boolean {
    const parts = this._value.split(".");
    return parts.length === 3;
  }

  toString(): string {
    // Don't expose the full token for security, just show partial
    const token = this._value;
    if (token.length <= 10) {
      return "[TOKEN]";
    }
    return `${token.substring(0, 4)}...${token.substring(token.length - 4)}`;
  }
}
