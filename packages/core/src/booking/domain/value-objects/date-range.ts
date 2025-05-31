import { Either } from "../../../_shared/domain/either";
import { ValueObject } from "../../../_shared/domain/value-object";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import { InvalidDateRangeError } from "../errors/invalid-data-ranges.error";

export class DateRange extends ValueObject<string> {
  private constructor(
    public readonly checkIn: Date,
    public readonly checkOut: Date,
  ) {
    super(`${checkIn.toISOString()}:${checkOut.toISOString()}`);
  }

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

  equals(other: DateRange): boolean {
    return this.checkIn.getTime() === other.checkIn.getTime() && this.checkOut.getTime() === other.checkOut.getTime();
  }

  toString(): string {
    return `DateRange(${this.checkIn.toISOString()} - ${this.checkOut.toISOString()})`;
  }
}
