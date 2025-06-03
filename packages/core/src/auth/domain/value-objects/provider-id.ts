import { Either } from "../../../_shared/domain/either";
import { ValueObject } from "../../../_shared/domain/value-object";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import { InvalidProviderIdError } from "../errors/invalid-provider-id.error";

/**
 * ProviderId value object representing an external authentication provider's user ID.
 * This ID is issued by external providers (Clerk, Auth0, AWS Cognito, etc.)
 * and is different from our internal UserId.
 */
export class ProviderId extends ValueObject<string> {
  private constructor(value: string) {
    super(value);
  }

  /**
   * Creates a ProviderId from a provider user ID string
   * @param id Raw provider user ID string
   * @returns Either validation error or valid ProviderId
   */
  static create(id: string): Either<ValidationError, ProviderId> {
    if (!ProviderId.isValid(id)) {
      return Either.left(new InvalidProviderIdError());
    }

    return Either.right(new ProviderId(id));
  }

  /**
   * Validates if the provider ID format is acceptable
   * @param id Provider ID string to validate
   * @returns true if valid format
   */
  private static isValid(id: string): boolean {
    if (!id || typeof id !== "string") {
      return false;
    }

    // Basic validation: non-empty, reasonable length, alphanumeric with common separators
    const trimmed = id.trim();
    return trimmed.length > 0 && trimmed.length <= 255 && /^[a-zA-Z0-9_\-|:.@]+$/.test(trimmed);
  }

  /**
   * Returns the raw provider ID value
   */
  get id(): string {
    return this._value;
  }

  toString(): string {
    return this._value;
  }
}
