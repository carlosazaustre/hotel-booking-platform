import { RoomId } from "@/rooms/domain/value-objects/room-id";
import { AggregateRoot } from "@/shared/domain/aggregate-root";
import { Either } from "@/shared/domain/either";
import type { ValidationError } from "@/shared/validation/validation-error";
import { Id } from "@/shared/value-objects/id";
import { Money, type MoneyCurrencyValue } from "@/shared/value-objects/money";
import { BookingRoomNotFoundError, InvalidBookingRoomError } from "../errors/invalid-booking-room.error";
import { BookingEmptyRooms, BookingPriceError } from "../errors/invalid-booking.error";
import { BookingCreatedEvent, BookingRoomAddedEvent, BookingRoomRemovedEvent } from "../events/booking-events";
import { BookingId } from "../value-objects/booking-id";
import { BookingStatus } from "../value-objects/booking-status";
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
  id?: BookingId; // Optional for creation, will be generated if not provided
  guestId: GuestId;
  dateRange: DateRange;
  status: BookingStatus;
  totalPrice: Money;
  roomIds?: RoomId[];
}

export interface BookingPrimitiveProps {
  id?: string; // Optional for creation, will be generated if not provided
  guestId: string;
  checkInDate: string; // ISO date string
  checkOutDate: string; // ISO date string
  status: string;
  totalPriceAmount: number;
  totalPriceCurrency: string;
  roomIds?: string[];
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
    if (!(props.totalPrice instanceof Money)) {
      return Either.left(new BookingPriceError());
    }

    const bookingId = props.id || BookingId.generate().getOrThrow();
    const booking = new Booking(
      bookingId,
      props.guestId,
      props.roomIds,
      props.dateRange,
      props.status,
      props.totalPrice,
    );

    booking.addDomainEvent(new BookingCreatedEvent(booking.id, booking.guestId));
    return Either.right(booking);
  }

  static createFromPrimitives(props: BookingPrimitiveProps): Either<ValidationError, Booking> {
    // Create value objects from primitive data
    const bookingIdResult = props.id ? BookingId.generate(props.id) : BookingId.generate();
    if (bookingIdResult.isLeft()) {
      return Either.left(bookingIdResult.getLeft());
    }

    const guestIdResult = Id.create({ type: "user", id: props.guestId });
    if (guestIdResult.isLeft()) {
      return Either.left(guestIdResult.getLeft());
    }

    const dateRangeResult = DateRange.create(new Date(props.checkInDate), new Date(props.checkOutDate));
    if (dateRangeResult.isLeft()) {
      return Either.left(dateRangeResult.getLeft());
    }

    const statusResult = BookingStatus.create(props.status);
    if (statusResult.isLeft()) {
      return Either.left(statusResult.getLeft());
    }

    const totalPriceResult = Money.create({
      amount: props.totalPriceAmount,
      currency: props.totalPriceCurrency as MoneyCurrencyValue,
    });
    if (totalPriceResult.isLeft()) {
      return Either.left(totalPriceResult.getLeft());
    }

    // Create room IDs if provided
    let roomIds: RoomId[] = [];
    if (props.roomIds && props.roomIds.length > 0) {
      const roomIdResults = props.roomIds.map(id => RoomId.generate(id));
      const invalidRoomIds = roomIdResults.filter(result => result.isLeft());
      if (invalidRoomIds.length > 0) {
        return Either.left(invalidRoomIds[0].getLeft());
      }
      roomIds = roomIdResults.map(result => result.getRight());
    }

    // Logic rules: At least one room must be booked.
    if (roomIds.length === 0) {
      return Either.left(new BookingEmptyRooms());
    }

    const bookingId = bookingIdResult.getRight();
    const guestId = guestIdResult.getRight();
    const dateRange = dateRangeResult.getRight();
    const status = statusResult.getRight();
    const totalPrice = totalPriceResult.getRight();

    const booking = new Booking(
      bookingId,
      guestId,
      roomIds,
      dateRange,
      status,
      totalPrice,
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
