import { describe, expect, it } from "vitest";
import {
  expectEventProperties,
  expectTimestampWithinRange,
  testAggregateId,
  testEventName,
} from "../../../__tests__/fixtures/common";
import { givenRoomEventTestData } from "../../../__tests__/fixtures/domain/rooms";
import { RoomDeletedEvent } from "./room-deleted.event";

describe("RoomDeletedEvent", () => {
  describe("constructor", () => {
    it("should create a room deleted event with valid properties", () => {
      // Given
      const { roomId, roomNumber } = givenRoomEventTestData();

      // When
      const event = new RoomDeletedEvent(roomId, roomNumber);

      // Then
      expectEventProperties(event, { roomId, roomNumber });
    });

    it("should create event with current timestamp", () => {
      // Given
      const { roomId, roomNumber } = givenRoomEventTestData();
      const beforeCreation = Date.now();

      // When
      const event = new RoomDeletedEvent(roomId, roomNumber);

      // Then
      const afterCreation = Date.now();
      expectTimestampWithinRange(event, beforeCreation, afterCreation);
    });
  });

  describe("eventName", () => {
    it("should return the correct event name", () => {
      const { roomId, roomNumber } = givenRoomEventTestData();
      testEventName(() => new RoomDeletedEvent(roomId, roomNumber), "room.deleted");
    });
  });

  describe("aggregateId", () => {
    it("should return the room id as string", () => {
      const { roomId, roomNumber } = givenRoomEventTestData();
      testAggregateId(
        () => new RoomDeletedEvent(roomId, roomNumber),
        (event) => event.roomId.value,
      );
    });
  });
});
