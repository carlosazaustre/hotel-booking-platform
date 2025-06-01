import { Either } from "../../../_shared/domain/either";
import { ValueObject } from "../../../_shared/domain/value-object";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import { BookingStatusRequiredError, InvalidBookingStatusError } from "../errors/invalid-booking-status.error";

export enum BookingStatusValue {
  PENDING = "pending",
  CONFIRMED = "confirmed",
  CANCELLED = "cancelled",
  CHECKED_IN = "checked_in",
  CHECKED_OUT = "checked_out",
}

export class BookingStatus extends ValueObject<string> {
  private static readonly ALLOWED_STATUSES: string[] = Object.values(BookingStatusValue);

  private constructor(value: string) {
    super(value);
  }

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
