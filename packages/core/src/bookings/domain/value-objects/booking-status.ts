import { Either } from "../../../_shared/domain/either";
import { ValueObject } from "../../../_shared/domain/value-object";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import { BookingStatusRequiredError, InvalidBookingStatusError } from "../errors/invalid-booking-status.error";

/**
 * Enum representing the possible status values for a booking.
 */
export enum BookingStatusValue {
  PENDING = "pending",
  CONFIRMED = "confirmed",
  CANCELLED = "cancelled",
  CHECKED_IN = "checked_in",
  CHECKED_OUT = "checked_out",
}

/**
 * Represents the status of a booking as a value object.
 * 
 * Valid statuses: pending, confirmed, cancelled, checked_in, checked_out.
 * Input is normalized by trimming whitespace and converting to lowercase.
 * 
 * @example
 * ```typescript
 * const status = BookingStatus.create("CONFIRMED");
 * if (status.isRight()) {
 *   console.log(status.getRight().value); // "confirmed"
 * }
 * ```
 */
export class BookingStatus extends ValueObject<string> {
  private static readonly ALLOWED_STATUSES: string[] = Object.values(BookingStatusValue);

  private constructor(value: string) {
    super(value);
  }

  /**
   * Creates a new BookingStatus instance with validation and normalization.
   * 
   * @param status - The booking status as a string (case-insensitive)
   * @returns Either a ValidationError or a valid BookingStatus instance
   * 
   * @example
   * ```typescript
   * const status = BookingStatus.create("Pending");
   * if (status.isRight()) {
   *   console.log('Valid status:', status.getRight().value); // "pending"
   * }
   * ```
   */
  static create(status: string): Either<ValidationError, BookingStatus> {
    if (!status || typeof status !== "string" || status.trim() === "") {
      return Either.left(new BookingStatusRequiredError());
    }

    const normalizedStatus = status.trim().toLowerCase();
    if (!BookingStatus.ALLOWED_STATUSES.includes(normalizedStatus)) {
      return Either.left(new InvalidBookingStatusError());
    }

    return Either.right(new BookingStatus(normalizedStatus));
  }
}
