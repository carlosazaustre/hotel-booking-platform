import {
  expectEventProperties,
  expectTimestampWithinRange,
  testAggregateId,
  testEventName,
} from "@/test/fixtures/common";
import { givenValidRoomId } from "@/test/fixtures/domain/rooms";
import { describe, expect, it } from "vitest";
import { RoomStatusValue } from "@/rooms/domain/value-objects/room-status";
import { RoomStatusChangedEvent } from "@/rooms/domain/events/room-status-changed.event";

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
      expectEventProperties(event, { roomId, previousStatus, newStatus });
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
      expectTimestampWithinRange(event, beforeCreation, afterCreation);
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
      const roomId = givenValidRoomId();
      testEventName(
        () => new RoomStatusChangedEvent(roomId, "available" as RoomStatusValue, "occupied" as RoomStatusValue),
        "room.status.changed",
      );
    });
  });

  describe("aggregateId", () => {
    it("should return the room id as string", () => {
      const roomId = givenValidRoomId();
      testAggregateId(
        () => new RoomStatusChangedEvent(roomId, RoomStatusValue.AVAILABLE, RoomStatusValue.OCCUPIED),
        (event) => event.roomId.value,
      );
    });
  });
});
