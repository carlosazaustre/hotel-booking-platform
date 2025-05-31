import { AggregateRoot } from "../../../_shared/domain/aggregate-root";
import { Either } from "../../../_shared/domain/either";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import type { Id } from "../../../_shared/value-objects/id";
import type { RoomId } from "../../../rooms/domain/value-objects/room-id";
import { BookingEmptyRooms, BookingPriceError } from "../errors/invalid-booking.error";
import { BookingCreatedEvent } from "../events/booking-created.event";
import type { BookingId } from "../value-objects/booking-id";
import type { BookingStatus } from "../value-objects/booking-status";
import type { DateRange } from "../value-objects/date-range";

export type GuestId = Id;

export interface BookingProps {
  id: BookingId;
  guestId: GuestId;
  roomIds: RoomId[];
  dateRange: DateRange;
  status: BookingStatus;
  totalPrice: number; // TODO: Use a Money value object
}

export class Booking extends AggregateRoot {
  private constructor(
    public readonly id: BookingId,
    public readonly guestId: GuestId,
    public readonly roomIds: RoomId[],
    public readonly dateRange: DateRange,
    public status: BookingStatus,
    public totalPrice: number,
  ) {
    super();
  }

  static create(props: BookingProps): Either<ValidationError, Booking> {
    // Logic rules: At least one room must be booked.
    if (!props.roomIds || props.roomIds.length === 0) {
      return Either.left(new BookingEmptyRooms());
    }

    // Logic Rules: totalPrice must be a positive number.
    if (typeof props.totalPrice !== "number" || props.totalPrice <= 0) {
      return Either.left(new BookingPriceError());
    }

    const booking = new Booking(
      props.id,
      props.guestId,
      props.roomIds,
      props.dateRange,
      props.status,
      props.totalPrice,
    );

    booking.addDomainEvent(new BookingCreatedEvent(booking.id, booking.guestId));
    return Either.right(booking);
  }

  equals(other: Booking): boolean {
    return this.id.equals(other.id);
  }
}
