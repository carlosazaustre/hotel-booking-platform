import type { RoomId } from "@/rooms/domain/value-objects/room-id";
import type { DomainEvent } from "@/shared/domain/domain-event";
import type { UserId } from "@/users/domain/value-objects/user-id";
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

export class BookingConfirmedEvent implements DomainEvent {
  public readonly occurredOn: Date;

  constructor(
    public readonly bookingId: BookingId,
    public readonly guestId: UserId,
  ) {
    this.occurredOn = new Date();
  }

  eventName(): string {
    return "booking.confirmed";
  }

  aggregateId(): string {
    return this.bookingId.value;
  }
}
