import { Either } from "../../../_shared/domain/either";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import { Id } from "../../../_shared/value-objects/id";

/**
 * Represents a unique identifier for a user.
 * 
 * Extends the base Id class with user-specific typing.
 * Can generate a new unique ID or validate an existing one.
 * 
 * @example
 * ```typescript
 * // Generate a new user ID
 * const userId = UserId.generate();
 * if (userId.isRight()) {
 *   console.log('New user ID:', userId.getRight().value);
 * }
 * 
 * // Use existing ID
 * const existingId = UserId.generate("existing-uuid");
 * ```
 */
export class UserId extends Id {
  private constructor(_value: string) {
    super("user", _value);
  }

  /**
   * Generates a new UserId with optional existing ID validation.
   * 
   * @param id - Optional existing ID string to validate, or generates new UUID if not provided
   * @returns Either a ValidationError or a valid UserId instance
   * 
   * @example
   * ```typescript
   * // Generate new ID
   * const newId = UserId.generate();
   * 
   * // Validate existing ID
   * const existingId = UserId.generate("550e8400-e29b-41d4-a716-446655440000");
   * ```
   */
  static generate(id?: string): Either<ValidationError, UserId> {
    const result = Id.create({ type: "user", id });

    return result.fold(
      (error) => Either.left(error),
      (validId) => Either.right(new UserId(validId.value)),
    );
  }
}
