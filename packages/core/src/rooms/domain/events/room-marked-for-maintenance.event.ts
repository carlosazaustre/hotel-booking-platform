import type { DomainEvent } from "../../../_shared/domain/domain-event";
import type { RoomId } from "../value-objects/room-id";

export class RoomMarkedForMaintenanceEvent implements DomainEvent {
  public readonly occurredOn: Date;

  constructor(
    public readonly roomId: RoomId,
    public readonly reason?: string,
  ) {
    this.occurredOn = new Date();
  }

  eventName(): string {
    return "room.marked.for.maintenance";
  }

  aggregateId(): string {
    return this.roomId.value;
  }
}
