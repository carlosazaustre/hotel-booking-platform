import {
  expectEventProperties,
  expectTimestampWithinRange,
  testAggregateId,
  testEventName,
} from "@/test/fixtures/common";
import { givenRoomEventTestData } from "@/test/fixtures/domain/rooms";
import { describe, expect, it } from "vitest";
import { RoomUpdatedEvent } from "@/rooms/domain/events/room-updated.event";

describe("RoomUpdatedEvent", () => {
  describe("constructor", () => {
    it("should create a room updated event with valid properties", () => {
      // Given
      const { roomId } = givenRoomEventTestData();
      const changes = {
        type: { previous: "single" as const, current: "double" as const },
        capacity: { previous: 2, current: 4 },
        priceAmount: { previous: 99.99, current: 149.99 },
      };

      // When
      const event = new RoomUpdatedEvent(roomId, changes);

      // Then
      expectEventProperties(event, { roomId, changes });
    });

    it("should create event with current timestamp", () => {
      // Given
      const { roomId } = givenRoomEventTestData();
      const changes = {
        type: { previous: "single" as const, current: "suite" as const },
      };
      const beforeCreation = Date.now();

      // When
      const event = new RoomUpdatedEvent(roomId, changes);

      // Then
      const afterCreation = Date.now();
      expectTimestampWithinRange(event, beforeCreation, afterCreation);
    });

    it("should handle single field changes", () => {
      // Given
      const { roomId } = givenRoomEventTestData();
      const changes = {
        priceAmount: { previous: 99.99, current: 199.99 },
      };

      // When
      const event = new RoomUpdatedEvent(roomId, changes);

      // Then
      expect(event.changes).toEqual(changes);
      expect(event.changes.type).toBeUndefined();
      expect(event.changes.capacity).toBeUndefined();
      expect(event.changes.priceAmount).toBeDefined();
    });

    it("should handle multiple field changes", () => {
      // Given
      const { roomId } = givenRoomEventTestData();
      const changes = {
        type: { previous: "single" as const, current: "family" as const },
        capacity: { previous: 2, current: 5 },
        priceAmount: { previous: 99.99, current: 299.99 },
        priceCurrency: { previous: "USD", current: "EUR" },
      };

      // When
      const event = new RoomUpdatedEvent(roomId, changes);

      // Then
      expect(event.changes).toEqual(changes);
      expect(Object.keys(event.changes)).toHaveLength(4);
    });

    it("should handle empty changes object", () => {
      // Given
      const { roomId } = givenRoomEventTestData();
      const changes = {};

      // When
      const event = new RoomUpdatedEvent(roomId, changes);

      // Then
      expect(event.changes).toEqual({});
      expect(Object.keys(event.changes)).toHaveLength(0);
    });
  });

  describe("eventName", () => {
    it("should return the correct event name", () => {
      const { roomId } = givenRoomEventTestData();
      const changes = { type: { previous: "single" as const, current: "double" as const } };
      testEventName(() => new RoomUpdatedEvent(roomId, changes), "room.updated");
    });
  });

  describe("aggregateId", () => {
    it("should return the room id as string", () => {
      const { roomId } = givenRoomEventTestData();
      const changes = { capacity: { previous: 2, current: 4 } };
      testAggregateId(
        () => new RoomUpdatedEvent(roomId, changes),
        (event) => event.roomId.value,
      );
    });
  });
});