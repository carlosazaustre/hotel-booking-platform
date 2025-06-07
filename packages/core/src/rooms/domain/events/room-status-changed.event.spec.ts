import { describe, expect, it } from "vitest";
import { givenValidRoomId } from "../../../__tests__/fixtures/domain/rooms";
import { RoomStatus } from "../value-objects/room-status";
import { RoomStatusChangedEvent } from "./room-status-changed.event";

describe("RoomStatusChangedEvent", () => {
  describe("constructor", () => {
    it("should create a room status changed event with valid properties", () => {
      // Given
      const roomId = givenValidRoomId();
      const previousStatus = "available";
      const newStatus = "occupied";

      // When
      const event = new RoomStatusChangedEvent(roomId, previousStatus, newStatus);

      // Then
      expect(event.roomId).toBe(roomId);
      expect(event.previousStatus).toBe(previousStatus);
      expect(event.newStatus).toBe(newStatus);
      expect(event.occurredOn).toBeInstanceOf(Date);
      expect(event.occurredOn.getTime()).toBeLessThanOrEqual(Date.now());
    });

    it("should create event with current timestamp", () => {
      // Given
      const roomId = givenValidRoomId();
      const previousStatus = "maintenance";
      const newStatus = "available";
      const beforeCreation = Date.now();

      // When
      const event = new RoomStatusChangedEvent(roomId, previousStatus, newStatus);

      // Then
      const afterCreation = Date.now();
      expect(event.occurredOn.getTime()).toBeGreaterThanOrEqual(beforeCreation);
      expect(event.occurredOn.getTime()).toBeLessThanOrEqual(afterCreation);
    });

    it("should handle all valid status transitions", () => {
      // Given
      const roomId = givenValidRoomId();
      const statuses = ["available", "occupied", "maintenance", "cleaning"];

      // When & Then
      for (const previousStatus of statuses) {
        for (const newStatus of statuses) {
          if (previousStatus !== newStatus) {
            // biome-ignore lint/suspicious/noExplicitAny: Testing with string values for status enum
            const event = new RoomStatusChangedEvent(roomId, previousStatus as any, newStatus as any);
            expect(event.previousStatus).toBe(previousStatus);
            expect(event.newStatus).toBe(newStatus);
          }
        }
      }
    });
  });

  describe("eventName", () => {
    it("should return the correct event name", () => {
      // Given
      const roomId = givenValidRoomId();
      const event = new RoomStatusChangedEvent(roomId, "available", "occupied");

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
      const event = new RoomStatusChangedEvent(roomId, "available", "occupied");

      // When
      const aggregateId = event.aggregateId();

      // Then
      expect(aggregateId).toBe(roomId.value);
      expect(typeof aggregateId).toBe("string");
    });
  });
});
