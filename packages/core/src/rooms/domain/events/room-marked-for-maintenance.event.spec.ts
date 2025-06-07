import { describe, expect, it } from "vitest";
import {
  expectEventProperties,
  expectTimestampWithinRange,
  testAggregateId,
  testEventName,
} from "../../../__tests__/fixtures/common";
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
      expectEventProperties(event, { roomId, reason });
    });

    it("should create event without reason when not provided", () => {
      // Given
      const roomId = givenValidRoomId();

      // When
      const event = new RoomMarkedForMaintenanceEvent(roomId);

      // Then
      expectEventProperties(event, { roomId });
      expect(event.reason).toBeUndefined();
    });

    it("should create event with current timestamp", () => {
      // Given
      const roomId = givenValidRoomId();
      const beforeCreation = Date.now();

      // When
      const event = new RoomMarkedForMaintenanceEvent(roomId);

      // Then
      const afterCreation = Date.now();
      expectTimestampWithinRange(event, beforeCreation, afterCreation);
    });
  });

  describe("eventName", () => {
    it("should return the correct event name", () => {
      const roomId = givenValidRoomId();
      testEventName(() => new RoomMarkedForMaintenanceEvent(roomId), "room.marked.for.maintenance");
    });
  });

  describe("aggregateId", () => {
    it("should return the room id as string", () => {
      const roomId = givenValidRoomId();
      testAggregateId(
        () => new RoomMarkedForMaintenanceEvent(roomId),
        (event) => event.roomId.value,
      );
    });
  });
});
