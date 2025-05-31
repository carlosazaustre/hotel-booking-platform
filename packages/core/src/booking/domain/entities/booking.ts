import { AggregateRoot } from "../../../_shared/domain/aggregate-root";
import { Either } from "../../../_shared/domain/either";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import type { Id } from "../../../_shared/value-objects/id";
import { Money } from "../../../_shared/value-objects/money";
import type { RoomId } from "../../../rooms/domain/value-objects/room-id";
import { BookingRoomNotFoundError, InvalidBookingRoomError } from "../errors/invalid-booking-room.error";
import { BookingEmptyRooms, BookingPriceError } from "../errors/invalid-booking.error";
import { BookingCreatedEvent, BookingRoomAddedEvent, BookingRoomRemovedEvent } from "../events/booking-events";
import type { BookingId } from "../value-objects/booking-id";
import type { BookingStatus } from "../value-objects/booking-status";
import type { DateRange } from "../value-objects/date-range";

export type GuestId = Id;

export interface BookingProps {
  id: BookingId;
  guestId: GuestId;
  dateRange: DateRange;
  status: BookingStatus;
  totalPrice: Money;
  roomIds?: RoomId[];
}

export class Booking extends AggregateRoot {
  private _roomIds: RoomId[];
  private _totalPrice: Money;

  private constructor(
    public readonly id: BookingId,
    public readonly guestId: GuestId,
    roomIds: RoomId[],
    public readonly dateRange: DateRange,
    public readonly status: BookingStatus,
    totalPrice: Money,
  ) {
    super();
    this._roomIds = roomIds;
    this._totalPrice = totalPrice;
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

  get totalPrice(): Money {
    return this._totalPrice;
  }

  get roomIds(): RoomId[] {
    return this._roomIds;
  }

  addRoom(roomId: RoomId, roomPrice: Money): Either<ValidationError, void> {
    if (this._roomIds.includes(roomId)) {
      return Either.left(new InvalidBookingRoomError());
    }

    this._roomIds.push(roomId);
    const { amount, currency } = this._totalPrice;

    const result = Money.create({ amount: amount + roomPrice.amount, currency });
    if (result.isLeft()) {
      return Either.left(new BookingPriceError());
    }
    this._totalPrice = result.getRight();

    this.addDomainEvent(new BookingRoomAddedEvent(this.id, roomId));
    return Either.right(undefined);
  }

  removeRoom(roomId: RoomId, roomPrice: Money): Either<ValidationError, void> {
    const roomIndex = this._roomIds.indexOf(roomId);
    if (roomIndex === -1) {
      return Either.left(new BookingRoomNotFoundError());
    }

    this._roomIds.splice(roomIndex, 1);
    const result = Money.create({
      amount: this._totalPrice.amount - roomPrice.amount,
      currency: this._totalPrice.currency,
    });
    if (result.isLeft()) {
      return Either.left(new BookingPriceError());
    }
    this._totalPrice = result.getRight();

    this.addDomainEvent(new BookingRoomRemovedEvent(this.id, roomId));
    return Either.right(undefined);
  }

  equals(other: Booking): boolean {
    return this.id.equals(other.id);
  }
}
