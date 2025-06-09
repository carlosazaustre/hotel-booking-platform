import { Either } from "@/shared/domain/either";
import { Id } from "@/shared/domain/value-objects/id";
import type { ValidationError } from "@/shared/validation/validation-error";

/**
 * Represents a unique identifier for a hotel room.
 *
 * Extends the base Id class with room-specific typing.
 * Can generate a new unique ID or validate an existing one.
 *
 * @example
 * ```typescript
 * // Generate a new room ID
 * const roomId = RoomId.generate();
 * if (roomId.isRight()) {
 *   console.log('New room ID:', roomId.getRight().value);
 * }
 *
 * // Use existing ID
 * const existingId = RoomId.generate("existing-uuid");
 * ```
 */
export class RoomId extends Id {
  private constructor(_value: string) {
    super("room", _value);
  }

  /**
   * Generates a new RoomId with optional existing ID validation.
   *
   * @param id - Optional existing ID string to validate, or generates new UUID if not provided
   * @returns Either a ValidationError or a valid RoomId instance
   *
   * @example
   * ```typescript
   * // Generate new ID
   * const newId = RoomId.generate();
   *
   * // Validate existing ID
   * const existingId = RoomId.generate("550e8400-e29b-41d4-a716-446655440000");
   * ```
   */
  static generate(id?: string): Either<ValidationError, RoomId> {
    const result = Id.create({ type: "room", id });

    return result.fold(
      (error) => Either.left(error),
      (validId) => Either.right(new RoomId(validId.value)),
    );
  }
}
