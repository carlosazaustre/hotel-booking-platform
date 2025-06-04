import { Either } from "../../../_shared/domain/either";
import { ValueObject } from "../../../_shared/domain/value-object";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import { InvalidRoomNumberFormatError, RoomNumberRequiredError } from "../errors/invalid-room-number.error";

/**
 * Represents a hotel room number as a value object.
 * 
 * Rules:
 * - Must be a non-empty string
 * - Only alphanumeric characters allowed
 * - Maximum length of 8 characters
 * - Automatically normalized to uppercase
 * 
 * @example
 * ```typescript
 * const roomNumber = RoomNumber.create("101a");
 * if (roomNumber.isRight()) {
 *   console.log(roomNumber.getRight().value); // "101A"
 * }
 * ```
 */
export class RoomNumber extends ValueObject<string> {
  private constructor(value: string) {
    super(value);
    this.freeze();
  }

  /**
   * Creates a new RoomNumber instance with validation and normalization.
   * 
   * @param number - The room number as a string (will be normalized to uppercase)
   * @returns Either a ValidationError or a valid RoomNumber instance
   * 
   * @example
   * ```typescript
   * const roomNumber = RoomNumber.create("suite12");
   * if (roomNumber.isRight()) {
   *   console.log('Valid room number:', roomNumber.getRight().value); // "SUITE12"
   * }
   * ```
   */
  static create(number: string): Either<ValidationError, RoomNumber> {
    if (!number || typeof number !== "string" || number.trim() === "") {
      return Either.left(new RoomNumberRequiredError());
    }

    const normalized = number.trim().toUpperCase();
    const isValidFormat = /^[A-Z0-9]{1,8}$/.test(normalized);

    if (!isValidFormat) {
      return Either.left(new InvalidRoomNumberFormatError());
    }

    return Either.right(new RoomNumber(normalized));
  }
}
