import { describe, expect, it } from "vitest";
import {
  expectEventProperties,
  expectTimestampWithinRange,
  testAggregateId,
  testEventName,
} from "../../../__tests__/fixtures/common";
import { givenRoomEventTestData } from "../../../__tests__/fixtures/domain/rooms";
import { RoomCreatedEvent } from "./room-created.event";

describe("RoomCreatedEvent", () => {
  describe("constructor", () => {
    it("should create a room created event with valid properties", () => {
      // Given
      const { roomId, roomNumber } = givenRoomEventTestData();
      const roomType = "single";
      const capacity = 2;

      // When
      const event = new RoomCreatedEvent(roomId, roomNumber, roomType, capacity);

      // Then
      expectEventProperties(event, { roomId, roomNumber, roomType, capacity });
    });

    it("should create event with current timestamp", () => {
      // Given
      const { roomId, roomNumber } = givenRoomEventTestData();
      const roomType = "double";
      const capacity = 4;
      const beforeCreation = Date.now();

      // When
      const event = new RoomCreatedEvent(roomId, roomNumber, roomType, capacity);

      // Then
      const afterCreation = Date.now();
      expectTimestampWithinRange(event, beforeCreation, afterCreation);
    });

    it("should handle different room types and capacities", () => {
      // Given
      const { roomId, roomNumber } = givenRoomEventTestData();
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
      const { roomId, roomNumber } = givenRoomEventTestData();
      testEventName(() => new RoomCreatedEvent(roomId, roomNumber, "single", 2), "room.created");
    });
  });

  describe("aggregateId", () => {
    it("should return the room id as string", () => {
      const { roomId, roomNumber } = givenRoomEventTestData();
      testAggregateId(
        () => new RoomCreatedEvent(roomId, roomNumber, "single", 2),
        (event) => event.roomId.value,
      );
    });
  });
});
