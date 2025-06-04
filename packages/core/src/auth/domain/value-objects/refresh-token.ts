import { Either } from "../../../_shared/domain/either";
import { ValueObject } from "../../../_shared/domain/value-object";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import { InvalidRefreshTokenError } from "../errors/invalid-refresh-token.error";

/**
 * RefreshToken value object representing a refresh token.
 * Encapsulates validation and token operations for refresh tokens.
 */
export class RefreshToken extends ValueObject<string> {
  private constructor(value: string) {
    super(value);
  }

  /**
   * Creates a RefreshToken from a token string
   * @param token Raw refresh token string
   * @returns Either validation error or valid RefreshToken
   */
  static create(token: string): Either<ValidationError, RefreshToken> {
    if (!RefreshToken.isValid(token)) {
      return Either.left(new InvalidRefreshTokenError());
    }

    return Either.right(new RefreshToken(token));
  }

  /**
   * Validates if the refresh token format is acceptable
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
      return "[REFRESH_TOKEN]";
    }
    return `${token.substring(0, 4)}...${token.substring(token.length - 4)}`;
  }
}
