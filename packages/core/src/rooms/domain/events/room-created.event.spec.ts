import { describe, expect, it } from "vitest";
import { givenValidRoomId, givenValidRoomNumber } from "../../../__tests__/fixtures/domain/rooms";
import { RoomCreatedEvent } from "./room-created.event";

describe("RoomCreatedEvent", () => {
  describe("constructor", () => {
    it("should create a room created event with valid properties", () => {
      // Given
      const roomId = givenValidRoomId();
      const roomNumber = givenValidRoomNumber();
      const roomType = "single";
      const capacity = 2;

      // When
      const event = new RoomCreatedEvent(roomId, roomNumber, roomType, capacity);

      // Then
      expect(event.roomId).toBe(roomId);
      expect(event.roomNumber).toBe(roomNumber);
      expect(event.roomType).toBe(roomType);
      expect(event.capacity).toBe(capacity);
      expect(event.occurredOn).toBeInstanceOf(Date);
      expect(event.occurredOn.getTime()).toBeLessThanOrEqual(Date.now());
    });

    it("should create event with current timestamp", () => {
      // Given
      const roomId = givenValidRoomId();
      const roomNumber = givenValidRoomNumber();
      const roomType = "double";
      const capacity = 4;
      const beforeCreation = Date.now();

      // When
      const event = new RoomCreatedEvent(roomId, roomNumber, roomType, capacity);

      // Then
      const afterCreation = Date.now();
      expect(event.occurredOn.getTime()).toBeGreaterThanOrEqual(beforeCreation);
      expect(event.occurredOn.getTime()).toBeLessThanOrEqual(afterCreation);
    });

    it("should handle different room types and capacities", () => {
      // Given
      const roomId = givenValidRoomId();
      const roomNumber = givenValidRoomNumber();
      const testCases = [
        { roomType: "single", capacity: 1 },
        { roomType: "double", capacity: 2 },
        { roomType: "suite", capacity: 4 },
        { roomType: "deluxe", capacity: 6 },
      ];

      // When & Then
      for (const { roomType, capacity } of testCases) {
        // biome-ignore lint/suspicious/noExplicitAny: Testing with string values for room type enum
        const event = new RoomCreatedEvent(roomId, roomNumber, roomType as any, capacity);
        expect(event.roomType).toBe(roomType);
        expect(event.capacity).toBe(capacity);
      }
    });
  });

  describe("eventName", () => {
    it("should return the correct event name", () => {
      // Given
      const roomId = givenValidRoomId();
      const roomNumber = givenValidRoomNumber();
      const event = new RoomCreatedEvent(roomId, roomNumber, "single", 2);

      // When
      const eventName = event.eventName();

      // Then
      expect(eventName).toBe("room.created");
    });
  });

  describe("aggregateId", () => {
    it("should return the room id as string", () => {
      // Given
      const roomId = givenValidRoomId();
      const roomNumber = givenValidRoomNumber();
      const event = new RoomCreatedEvent(roomId, roomNumber, "single", 2);

      // When
      const aggregateId = event.aggregateId();

      // Then
      expect(aggregateId).toBe(roomId.value);
      expect(typeof aggregateId).toBe("string");
    });
  });
});
