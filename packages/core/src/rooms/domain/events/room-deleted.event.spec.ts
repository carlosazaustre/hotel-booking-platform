import { describe, expect, it } from "vitest";
import { givenValidRoomId, givenValidRoomNumber } from "../../../__tests__/fixtures/domain/rooms";
import { RoomDeletedEvent } from "./room-deleted.event";

describe("RoomDeletedEvent", () => {
  describe("constructor", () => {
    it("should create a room deleted event with valid properties", () => {
      // Given
      const roomId = givenValidRoomId();
      const roomNumber = givenValidRoomNumber();

      // When
      const event = new RoomDeletedEvent(roomId, roomNumber);

      // Then
      expect(event.roomId).toBe(roomId);
      expect(event.roomNumber).toBe(roomNumber);
      expect(event.occurredOn).toBeInstanceOf(Date);
      expect(event.occurredOn.getTime()).toBeLessThanOrEqual(Date.now());
    });

    it("should create event with current timestamp", () => {
      // Given
      const roomId = givenValidRoomId();
      const roomNumber = givenValidRoomNumber();
      const beforeCreation = Date.now();

      // When
      const event = new RoomDeletedEvent(roomId, roomNumber);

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
      const roomNumber = givenValidRoomNumber();
      const event = new RoomDeletedEvent(roomId, roomNumber);

      // When
      const eventName = event.eventName();

      // Then
      expect(eventName).toBe("room.deleted");
    });
  });

  describe("aggregateId", () => {
    it("should return the room id as string", () => {
      // Given
      const roomId = givenValidRoomId();
      const roomNumber = givenValidRoomNumber();
      const event = new RoomDeletedEvent(roomId, roomNumber);

      // When
      const aggregateId = event.aggregateId();

      // Then
      expect(aggregateId).toBe(roomId.value);
      expect(typeof aggregateId).toBe("string");
    });
  });
});
