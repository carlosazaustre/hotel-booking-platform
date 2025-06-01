import type { DomainEvent } from "../../../_shared/domain/domain-event";
import type { RoomId } from "../../../rooms/domain/value-objects/room-id";
import type { UserId } from "../../../users/domain/value-objects/user-id";
import type { BookingId } from "../value-objects/booking-id";

export class BookingCreatedEvent implements DomainEvent {
  public readonly occurredOn: Date;

  constructor(
    public readonly bookingId: BookingId,
    public readonly guestId: UserId,
  ) {
    this.occurredOn = new Date();
  }

  eventName(): string {
    return "booking.created";
  }

  aggregateId(): string {
    return this.bookingId.value;
  }
}

export class BookingRoomAddedEvent implements DomainEvent {
  public readonly occurredOn: Date;

  constructor(
    public readonly bookingId: BookingId,
    public readonly roomId: RoomId,
  ) {
    this.occurredOn = new Date();
  }

  eventName(): string {
    return "booking.room.added";
  }

  aggregateId(): string {
    return this.bookingId.value;
  }
}

export class BookingRoomRemovedEvent implements DomainEvent {
  public readonly occurredOn: Date;

  constructor(
    public readonly bookingId: BookingId,
    public readonly roomId: RoomId,
  ) {
    this.occurredOn = new Date();
  }

  eventName(): string {
    return "booking.room.removed";
  }

  aggregateId(): string {
    return this.bookingId.value;
  }
}
