import type { DomainEvent } from "../../../_shared/domain/domain-event";
import type { RoomId } from "../value-objects/room-id";
import type { RoomStatusValue } from "../value-objects/room-status";

export class RoomStatusChangedEvent implements DomainEvent {
  public readonly occurredOn: Date;

  constructor(
    public readonly roomId: RoomId,
    public readonly previousStatus: RoomStatusValue,
    public readonly newStatus: RoomStatusValue,
  ) {
    this.occurredOn = new Date();
  }

  eventName(): string {
    return "room.status.changed";
  }

  aggregateId(): string {
    return this.roomId.value;
  }
}
