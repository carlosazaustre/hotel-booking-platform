import type { DomainEvent } from "../../../_shared/domain/domain-event";
import type { RoomId } from "../value-objects/room-id";
import type { RoomNumber } from "../value-objects/room-number";
import type { RoomTypeValue } from "../value-objects/room-type";

export class RoomCreatedEvent implements DomainEvent {
  public readonly occurredOn: Date;

  constructor(
    public readonly roomId: RoomId,
    public readonly roomNumber: RoomNumber,
    public readonly roomType: RoomTypeValue,
    public readonly capacity: number,
  ) {
    this.occurredOn = new Date();
  }

  eventName(): string {
    return "room.created";
  }

  aggregateId(): string {
    return this.roomId.value;
  }
}
