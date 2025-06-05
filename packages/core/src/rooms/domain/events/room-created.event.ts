import type { DomainEvent } from "../../../_shared/domain/domain-event";
import type { RoomId } from "../value-objects/room-id";
import type { RoomNumber } from "../value-objects/room-number";
import type { RoomTypeValue } from "../value-objects/room-type";

/**
 * Domain event that is emitted when a new room is created in the system.
 * This event contains all the essential information about the newly created room
 * and can be used by other bounded contexts to react to room creation.
 */
export class RoomCreatedEvent implements DomainEvent {
  /** The date and time when this event occurred */
  public readonly occurredOn: Date;

  /**
   * Creates a new RoomCreatedEvent
   * @param roomId - The unique identifier of the created room
   * @param roomNumber - The room number (e.g., "101", "A-205")
   * @param roomType - The type of room (single, double, suite, etc.)
   * @param capacity - The maximum number of guests the room can accommodate
   */
  constructor(
    public readonly roomId: RoomId,
    public readonly roomNumber: RoomNumber,
    public readonly roomType: RoomTypeValue,
    public readonly capacity: number,
  ) {
    this.occurredOn = new Date();
  }

  /**
   * Returns the name of this domain event
   * @returns The event name "room.created"
   */
  eventName(): string {
    return "room.created";
  }

  /**
   * Returns the identifier of the aggregate that emitted this event
   * @returns The room ID as a string
   */
  aggregateId(): string {
    return this.roomId.value;
  }
}
