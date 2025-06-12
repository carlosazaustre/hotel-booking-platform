import type { DomainEvent } from "@/shared/domain/domain-event";
import type { RoomId } from "../value-objects/room-id";
import type { RoomTypeValue } from "../value-objects/room-type";

/**
 * Domain event that is emitted when a room is updated in the system.
 * This event contains information about the changes made to the room
 * and can be used by other bounded contexts to react to room updates.
 */
export class RoomUpdatedEvent implements DomainEvent {
  /** The date and time when this event occurred */
  public readonly occurredOn: Date;

  /**
   * Creates a new RoomUpdatedEvent
   * @param roomId - The unique identifier of the updated room
   * @param changes - Object containing the fields that were changed
   */
  constructor(
    public readonly roomId: RoomId,
    public readonly changes: {
      type?: { previous: RoomTypeValue; current: RoomTypeValue };
      capacity?: { previous: number; current: number };
      priceAmount?: { previous: number; current: number };
      priceCurrency?: { previous: string; current: string };
    },
  ) {
    this.occurredOn = new Date();
  }

  /**
   * Returns the name of this domain event
   * @returns The event name "room.updated"
   */
  eventName(): string {
    return "room.updated";
  }

  /**
   * Returns the identifier of the aggregate that emitted this event
   * @returns The room ID as a string
   */
  aggregateId(): string {
    return this.roomId.value;
  }
}
