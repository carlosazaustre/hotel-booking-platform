import { RoomId } from "@/rooms/domain/value-objects/room-id";
import { AggregateRoot } from "@/shared/domain/aggregate-root";
import { Either } from "@/shared/domain/either";
import { Id } from "@/shared/domain/value-objects/id";
import { Money, type MoneyCurrencyValue } from "@/shared/domain/value-objects/money";
import type { ValidationError } from "@/shared/validation/validation-error";
import { BookingRoomNotFoundError, InvalidBookingRoomError } from "../errors/invalid-booking-room.error";
import { InvalidBookingStatusTransitionError } from "../errors/invalid-booking-status.error";
import { BookingEmptyRooms, BookingPriceError } from "../errors/invalid-booking.error";
import {
  BookingConfirmedEvent,
  BookingCreatedEvent,
  BookingRoomAddedEvent,
  BookingRoomRemovedEvent,
} from "../events/booking-events";
import { BookingId } from "../value-objects/booking-id";
import { BookingStatus, BookingStatusValue } from "../value-objects/booking-status";
import { DateRange } from "../value-objects/date-range";

/**`
 * Booking entity representing a reservation made by a guest.
 * Rules:
 * 1. A booking must have at least one room.
 * 2. A booking must have a valid total price.
 * 3. A booking can have a status (e.g., confirmed, cancelled).
 * 4. A booking can have a date range.
 * 5. A booking can have multiple rooms associated with it.
 * 6. A booking can add or remove rooms, updating the total price accordingly.
 * 7. A booking can only add a room if it is not already included.
 */

export type GuestId = Id;

export interface BookingProps {
  id?: string; // Optional for creation, will be generated if not provided
  guestId: string;
  checkInDate: Date;
  checkOutDate: Date;
  status: string;
  totalAmount: number;
  totalCurrency: string;
  roomIds?: string[];
}

export class Booking extends AggregateRoot {
  private _roomIds: RoomId[];
  private _totalPrice: Money;
  private _status: BookingStatus;

  private constructor(
    public readonly id: BookingId,
    public readonly guestId: GuestId,
    roomIds: RoomId[],
    public readonly dateRange: DateRange,
    status: BookingStatus,
    totalPrice: Money,
  ) {
    super();
    this._roomIds = roomIds;
    this._totalPrice = totalPrice;
    this._status = status;
  }

  static create(props: BookingProps): Either<ValidationError, Booking> {
    const errors: ValidationError[] = [];

    // Logic rules: At least one room must be booked.
    if (!props.roomIds || props.roomIds.length === 0) {
      return Either.left(new BookingEmptyRooms());
    }

    // Create Value Objects from primitives
    const bookingStatusResult = BookingStatus.create(props.status);
    if (bookingStatusResult.isLeft()) {
      errors.push(bookingStatusResult.getLeft());
    }

    const dateRangeResult = DateRange.create(props.checkInDate, props.checkOutDate);
    if (dateRangeResult.isLeft()) {
      errors.push(dateRangeResult.getLeft());
    }

    const totalPriceResult = Money.create({
      amount: props.totalAmount,
      currency: props.totalCurrency as MoneyCurrencyValue,
    });
    if (totalPriceResult.isLeft()) {
      errors.push(totalPriceResult.getLeft());
    }

    // Create room IDs
    const roomIds: RoomId[] = [];
    for (const roomIdStr of props.roomIds) {
      const roomIdResult = RoomId.generate(roomIdStr);
      if (roomIdResult.isLeft()) {
        errors.push(roomIdResult.getLeft());
      } else {
        roomIds.push(roomIdResult.getRight());
      }
    }

    // Create guest ID
    const guestIdResult = Id.create({ type: "user", id: props.guestId });
    if (guestIdResult.isLeft()) {
      errors.push(guestIdResult.getLeft());
    }

    // Return early if there are validation errors
    if (errors.length > 0) {
      return Either.left(errors[0]); // Return first error for now
    }

    // Extract successful Value Objects
    const status = bookingStatusResult.getRight();
    const dateRange = dateRangeResult.getRight();
    const totalPrice = totalPriceResult.getRight();
    const guestId = guestIdResult.getRight();

    // Generate booking ID if not provided
    let bookingId: BookingId;
    if (props.id) {
      const idResult = BookingId.generate(props.id);
      if (idResult.isLeft()) {
        return Either.left(idResult.getLeft());
      }
      bookingId = idResult.getRight();
    } else {
      bookingId = BookingId.generate().getOrThrow();
    }

    const booking = new Booking(bookingId, guestId, roomIds, dateRange, status, totalPrice);

    booking.addDomainEvent(new BookingCreatedEvent(booking.id, booking.guestId));
    return Either.right(booking);
  }

  get totalPrice(): Money {
    return this._totalPrice;
  }

  get roomIds(): RoomId[] {
    return this._roomIds;
  }

  get status(): BookingStatus {
    return this._status;
  }

  /**
   * Confirms the booking by transitioning from pending to confirmed status.
   * Only bookings in pending status can be confirmed.
   * Emits a BookingConfirmedEvent when successful.
   *
   * @returns Either a ValidationError or void
   */
  confirm(): Either<ValidationError, void> {
    if (this._status.value !== BookingStatusValue.PENDING) {
      return Either.left(new InvalidBookingStatusTransitionError(this._status.value, BookingStatusValue.CONFIRMED));
    }

    const confirmedStatusResult = BookingStatus.create(BookingStatusValue.CONFIRMED);
    if (confirmedStatusResult.isLeft()) {
      return Either.left(confirmedStatusResult.getLeft());
    }

    this._status = confirmedStatusResult.getRight();
    this.addDomainEvent(new BookingConfirmedEvent(this.id, this.guestId));

    return Either.right(undefined);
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
