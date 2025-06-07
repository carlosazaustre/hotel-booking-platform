import { givenValidRoomId } from "../../../__tests__/fixtures/domain/rooms";
import { RoomStatusValue } from "../value-objects/room-status";
import { RoomStatusChangedEvent } from "./room-status-changed.event";

describe("RoomStatusChangedEvent", () => {
  describe("constructor", () => {
    it("should create an event with the provided values", () => {
      // Given
      const roomId = givenValidRoomId();
      const previousStatus: RoomStatusValue = RoomStatusValue.AVAILABLE;
      const newStatus: RoomStatusValue = RoomStatusValue.OCCUPIED;

      // When
      const event = new RoomStatusChangedEvent(roomId, previousStatus, newStatus);

      // Then
      expect(event.roomId).toBe(roomId);
      expect(event.previousStatus).toBe(previousStatus);
      expect(event.newStatus).toBe(newStatus);
      expect(event.occurredOn).toBeInstanceOf(Date);
      expect(event.occurredOn.getTime()).toBeLessThanOrEqual(Date.now());
    });

    it("should set occurredOn to current date", () => {
      // Given
      const roomId = givenValidRoomId();
      const previousStatus: RoomStatusValue = RoomStatusValue.MAINTENANCE;
      const newStatus: RoomStatusValue = RoomStatusValue.AVAILABLE;
      const beforeCreation = Date.now();

      // When
      const event = new RoomStatusChangedEvent(roomId, previousStatus, newStatus);

      // Then
      const afterCreation = Date.now();
      expect(event.occurredOn.getTime()).toBeGreaterThanOrEqual(beforeCreation);
      expect(event.occurredOn.getTime()).toBeLessThanOrEqual(afterCreation);
    });

    it("should handle all status combinations", () => {
      // Given
      const roomId = givenValidRoomId();
      const statuses: RoomStatusValue[] = [
        RoomStatusValue.AVAILABLE,
        RoomStatusValue.OCCUPIED,
        RoomStatusValue.MAINTENANCE,
      ];

      // When & Then
      for (const previousStatus of statuses) {
        for (const newStatus of statuses) {
          // biome-ignore lint/suspicious/noExplicitAny: <It is necessary to cast to any for testing purposes>
          const event = new RoomStatusChangedEvent(roomId, previousStatus as any, newStatus as any);
          expect(event.previousStatus).toBe(previousStatus);
          expect(event.newStatus).toBe(newStatus);
        }
      }
    });
  });

  describe("eventName", () => {
    it("should return the correct event name", () => {
      // Given
      const roomId = givenValidRoomId();
      const event = new RoomStatusChangedEvent(roomId, "available" as RoomStatusValue, "occupied" as RoomStatusValue);

      // When
      const eventName = event.eventName();

      // Then
      expect(eventName).toBe("room.status.changed");
    });
  });

  describe("aggregateId", () => {
    it("should return the room id as string", () => {
      // Given
      const roomId = givenValidRoomId();
      const event = new RoomStatusChangedEvent(roomId, RoomStatusValue.AVAILABLE, RoomStatusValue.OCCUPIED);

      // When
      const aggregateId = event.aggregateId();

      // Then
      expect(aggregateId).toBe(roomId.value);
      expect(typeof aggregateId).toBe("string");
    });
  });
});
