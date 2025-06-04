import { Either } from "../../../_shared/domain/either";
import { ValueObject } from "../../../_shared/domain/value-object";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import { InvalidDateRangeError } from "../errors/invalid-data-ranges.error";

/**
 * Represents a date range for booking stays as a value object.
 * 
 * Rules:
 * - Check-in and check-out must be valid Date objects
 * - Check-in date must be before check-out date
 * - Provides equality comparison and string formatting
 * 
 * @example
 * ```typescript
 * const checkIn = new Date('2024-01-15');
 * const checkOut = new Date('2024-01-18');
 * const dateRange = DateRange.create(checkIn, checkOut);
 * 
 * if (dateRange.isRight()) {
 *   const range = dateRange.getRight();
 *   console.log(range.checkIn); // 2024-01-15
 *   console.log(range.checkOut); // 2024-01-18
 * }
 * ```
 */
export class DateRange extends ValueObject<string> {
  private constructor(
    /** The check-in date for the booking */
    public readonly checkIn: Date,
    /** The check-out date for the booking */
    public readonly checkOut: Date,
  ) {
    super(`${checkIn.toISOString()}:${checkOut.toISOString()}`);
  }

  /**
   * Creates a new DateRange instance with validation.
   * 
   * @param checkIn - The check-in date
   * @param checkOut - The check-out date (must be after check-in)
   * @returns Either a ValidationError or a valid DateRange instance
   * 
   * @example
   * ```typescript
   * const range = DateRange.create(
   *   new Date('2024-06-01'),
   *   new Date('2024-06-05')
   * );
   * 
   * if (range.isRight()) {
   *   console.log('Valid date range created');
   * }
   * ```
   */
  static create(checkIn: Date, checkOut: Date): Either<ValidationError, DateRange> {
    if (
      !(checkIn instanceof Date) ||
      !(checkOut instanceof Date) ||
      Number.isNaN(checkIn.getTime()) ||
      Number.isNaN(checkOut.getTime())
    ) {
      return Either.left(new InvalidDateRangeError());
    }

    if (checkIn >= checkOut) {
      return Either.left(new InvalidDateRangeError());
    }

    return Either.right(new DateRange(checkIn, checkOut));
  }

  /**
   * Compares this DateRange with another for equality.
   * 
   * @param other - The DateRange to compare with
   * @returns True if both check-in and check-out dates are equal
   */
  equals(other: DateRange): boolean {
    return this.checkIn.getTime() === other.checkIn.getTime() && this.checkOut.getTime() === other.checkOut.getTime();
  }

  /**
   * Returns a formatted string representation of the date range.
   * 
   * @returns A string in the format "DateRange(checkIn - checkOut)" with ISO dates
   */
  toString(): string {
    return `DateRange(${this.checkIn.toISOString()} - ${this.checkOut.toISOString()})`;
  }
}
