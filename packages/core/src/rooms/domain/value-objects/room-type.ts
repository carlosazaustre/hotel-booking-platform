import { Either } from "../../../_shared/domain/either";
import { ValueObject } from "../../../_shared/domain/value-object";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import { InvalidRoomTypeError, RoomTypeRequiredError } from "../errors/invalid-room-type.error";

/**
 * Type definition for allowed room types.
 */
export type RoomTypeValue = "single" | "double" | "suite" | "triple" | "quad" | "family";

/**
 * Represents the type of a hotel room as a value object.
 * 
 * Valid room types: single, double, suite, triple, quad, family.
 * Input is normalized by trimming whitespace and converting to lowercase.
 * 
 * @example
 * ```typescript
 * const roomType = RoomType.create("SINGLE");
 * if (roomType.isRight()) {
 *   console.log(roomType.getRight().value); // "single"
 * }
 * ```
 */
export class RoomType extends ValueObject<string> {
  private static readonly ALLOWED_ROOM_TYPES = [
    "single",
    "double",
    "suite",
    "triple",
    "quad",
    "family",
  ] as RoomTypeValue[];

  private constructor(value: string) {
    super(value);
  }

  /**
   * Creates a new RoomType instance with validation.
   * 
   * @param type - The room type as a string (case-insensitive)
   * @returns Either a ValidationError or a valid RoomType instance
   * 
   * @example
   * ```typescript
   * const roomType = RoomType.create("Double");
   * if (roomType.isRight()) {
   *   console.log('Valid room type:', roomType.getRight().value); // "double"
   * }
   * ```
   */
  static create(type: string): Either<ValidationError, RoomType> {
    if (!type || typeof type !== "string" || type.trim() === "") {
      return Either.left(new RoomTypeRequiredError());
    }

    const normalized = type.trim().toLowerCase();
    if (!RoomType.ALLOWED_ROOM_TYPES.includes(normalized as RoomTypeValue)) {
      return Either.left(new InvalidRoomTypeError());
    }

    return Either.right(new RoomType(normalized));
  }
}
