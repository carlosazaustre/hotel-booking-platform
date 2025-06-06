import type { DomainEvent } from "../../../_shared/domain/domain-event";
import type { RoomId } from "../value-objects/room-id";
import type { RoomNumber } from "../value-objects/room-number";

/**
 * Domain event that is emitted when a room is deleted from the system.
 * This event contains essential information about the deleted room
 * and can be used by other bounded contexts to react to room deletion.
 */
export class RoomDeletedEvent implements DomainEvent {
  /** The date and time when this event occurred */
  public readonly occurredOn: Date;

  /**
   * Creates a new RoomDeletedEvent
   * @param roomId - The unique identifier of the deleted room
   * @param roomNumber - The room number (e.g., "101", "A-205")
   */
  constructor(
    public readonly roomId: RoomId,
    public readonly roomNumber: RoomNumber,
  ) {
    this.occurredOn = new Date();
  }

  /**
   * Returns the name of this domain event
   * @returns The event name "room.deleted"
   */
  eventName(): string {
    return "room.deleted";
  }

  /**
   * Returns the identifier of the aggregate that emitted this event
   * @returns The room ID as a string
   */
  aggregateId(): string {
    return this.roomId.value;
  }
}
