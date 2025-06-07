import { describe, expect, it } from "vitest";
import { givenValidRoomId } from "../../../__tests__/fixtures/domain/rooms";
import { RoomMarkedForMaintenanceEvent } from "./room-marked-for-maintenance.event";

describe("RoomMarkedForMaintenanceEvent", () => {
  describe("constructor", () => {
    it("should create a room marked for maintenance event with valid properties", () => {
      // Given
      const roomId = givenValidRoomId();
      const reason = "Plumbing repair needed";

      // When
      const event = new RoomMarkedForMaintenanceEvent(roomId, reason);

      // Then
      expect(event.roomId).toBe(roomId);
      expect(event.reason).toBe(reason);
      expect(event.occurredOn).toBeInstanceOf(Date);
      expect(event.occurredOn.getTime()).toBeLessThanOrEqual(Date.now());
    });

    it("should create event without reason when not provided", () => {
      // Given
      const roomId = givenValidRoomId();

      // When
      const event = new RoomMarkedForMaintenanceEvent(roomId);

      // Then
      expect(event.roomId).toBe(roomId);
      expect(event.reason).toBeUndefined();
      expect(event.occurredOn).toBeInstanceOf(Date);
    });

    it("should create event with current timestamp", () => {
      // Given
      const roomId = givenValidRoomId();
      const beforeCreation = Date.now();

      // When
      const event = new RoomMarkedForMaintenanceEvent(roomId);

      // Then
      const afterCreation = Date.now();
      expect(event.occurredOn.getTime()).toBeGreaterThanOrEqual(beforeCreation);
      expect(event.occurredOn.getTime()).toBeLessThanOrEqual(afterCreation);
    });
  });

  describe("eventName", () => {
    it("should return the correct event name", () => {
      // Given
      const roomId = givenValidRoomId();
      const event = new RoomMarkedForMaintenanceEvent(roomId);

      // When
      const eventName = event.eventName();

      // Then
      expect(eventName).toBe("room.marked.for.maintenance");
    });
  });

  describe("aggregateId", () => {
    it("should return the room id as string", () => {
      // Given
      const roomId = givenValidRoomId();
      const event = new RoomMarkedForMaintenanceEvent(roomId);

      // When
      const aggregateId = event.aggregateId();

      // Then
      expect(aggregateId).toBe(roomId.value);
      expect(typeof aggregateId).toBe("string");
    });
  });
});
