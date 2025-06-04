import { Either } from "../../../_shared/domain/either";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import { Id } from "../../../_shared/value-objects/id";

/**
 * Represents a unique identifier for a booking.
 * 
 * Extends the base Id class with booking-specific typing.
 * Can generate a new unique ID or validate an existing one.
 * 
 * @example
 * ```typescript
 * // Generate a new booking ID
 * const bookingId = BookingId.generate();
 * if (bookingId.isRight()) {
 *   console.log('New booking ID:', bookingId.getRight().value);
 * }
 * 
 * // Use existing ID
 * const existingId = BookingId.generate("existing-uuid");
 * ```
 */
export class BookingId extends Id {
  private constructor(_value: string) {
    super("booking", _value);
  }

  /**
   * Generates a new BookingId with optional existing ID validation.
   * 
   * @param id - Optional existing ID string to validate, or generates new UUID if not provided
   * @returns Either a ValidationError or a valid BookingId instance
   * 
   * @example
   * ```typescript
   * // Generate new ID
   * const newId = BookingId.generate();
   * 
   * // Validate existing ID
   * const existingId = BookingId.generate("550e8400-e29b-41d4-a716-446655440000");
   * ```
   */
  static generate(id?: string): Either<ValidationError, BookingId> {
    const result = Id.create({ type: "booking", id });

    return result.fold(
      (error) => Either.left(error),
      (validId) => Either.right(new BookingId(validId.value)),
    );
  }
}
