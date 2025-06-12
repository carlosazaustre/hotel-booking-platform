import { describe, it, expect } from "vitest";
import { givenValidRoom } from "@/test/fixtures/domain/rooms";
import { RoomUpdatedEvent } from "@/rooms/domain/events/room-updated.event";

describe("Room Update Integration", () => {
  it("should update room and emit event with correct changes", () => {
    // Given
    const room = givenValidRoom();
    const originalType = room.type.value;
    const originalPrice = room.price.amount;
    const originalCapacity = room.capacity.value;

    // When
    const updateResult = room.update({
      type: "suite",
      priceAmount: 299.99,
      capacity: 4,
    });

    // Then
    expect(updateResult.isRight()).toBe(true);
    const updatedRoom = updateResult.getRight();
    
    // Verify room properties updated
    expect(updatedRoom.type.value).toBe("suite");
    expect(updatedRoom.price.amount).toBe(299.99);
    expect(updatedRoom.capacity.value).toBe(4);
    
    // Verify room number and ID remained unchanged (immutable)
    expect(updatedRoom.id.equals(room.id)).toBe(true);
    expect(updatedRoom.number.equals(room.number)).toBe(true);

    // Verify event was emitted
    const events = updatedRoom.pullDomainEvents();
    expect(events).toHaveLength(1);
    expect(events[0]).toBeInstanceOf(RoomUpdatedEvent);

    const event = events[0] as RoomUpdatedEvent;
    expect(event.eventName()).toBe("room.updated");
    expect(event.changes).toEqual({
      type: { previous: originalType, current: "suite" },
      capacity: { previous: originalCapacity, current: 4 },
      priceAmount: { previous: originalPrice, current: 299.99 },
    });
  });

  it("should not emit event when no actual changes are made", () => {
    // Given
    const room = givenValidRoom();

    // When - update with same values
    const updateResult = room.update({
      type: room.type.value,
      priceAmount: room.price.amount,
      capacity: room.capacity.value,
    });

    // Then
    expect(updateResult.isRight()).toBe(true);
    const updatedRoom = updateResult.getRight();
    
    // No events should be emitted for no actual changes
    const events = updatedRoom.pullDomainEvents();
    expect(events).toHaveLength(0);
  });
});