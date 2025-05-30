import { describe, expect, it } from "vitest";
import { InvalidRoomStatusError } from "../errors/invalid-room-status.error";
import { RoomStatus, RoomStatusValue } from "./room-status";

// Test Data Builders
function givenValidRoomStatus(): string {
  return "available";
}
function givenInvalidRoomStatus(): string {
  return "invalid";
}
function givenEmptyRoomStatus(): string {
  return "";
}
function givenValidRoomStatusUpperCase(): string {
  return "OCCUPIED";
}
function givenValidRoomStatusLowerCase(): string {
  return "maintenance";
}

describe("RoomStatus - Value Object", () => {
  describe("create", () => {
    it("should create a valid room status", () => {
      // Given
      const validStatus = givenValidRoomStatus();
      // When
      const room = RoomStatus.create(validStatus).getOrThrow();
      // Then;
      expect(room.value).toBe(RoomStatusValue.AVAILABLE);
    });

    it("should create a room status from a string", () => {
      // Given
      const validStatus = givenValidRoomStatusLowerCase();
      // When
      const room = RoomStatus.create(validStatus).getOrThrow();
      // Then
      expect(room).toBeInstanceOf(RoomStatus);
      expect(room.value).toBe(RoomStatusValue.MAINTENANCE);
    });

    it("should return error for invalid status", () => {
      // Given
      const invalidStatus = givenInvalidRoomStatus();
      // When
      const result = RoomStatus.create(invalidStatus);
      // Then
      expect(result.isLeft()).toBe(true);
      const error = result.getLeft();
      expect(error.name).toBe("InvalidRoomStatusError");
      expect(error.field).toBe("status");
      expect(error.message).toBe("invalid");
    });

    it("should return error for empty status", () => {
      // Given
      const emptyStatus = givenEmptyRoomStatus();
      // When
      const result = RoomStatus.create(emptyStatus);
      // Then
      expect(result.isLeft()).toBe(true);
      const error = result.getLeft();
      expect(error.name).toBe("InvalidRoomStatusError");
      expect(error.field).toBe("status");
    });

    it("should accept all valid status values", () => {
      // Given
      const validStatuses = ["available", "occupied", "maintenance"];
      // When & Then
      for (const value of validStatuses) {
        const result = RoomStatus.create(value);
        expect(result.isRight()).toBe(true);
        const status = result.getOrThrow();
        expect(status).toBeInstanceOf(RoomStatus);
      }
    });
  });

  describe("factory methods", () => {
    it("should create available status", () => {
      // Given & When
      const status = RoomStatus.available();
      // Then
      expect(status.value).toBe(RoomStatusValue.AVAILABLE);
      expect(status.isAvailable()).toBe(true);
    });

    it("should create occupied status", () => {
      // Given & When
      const status = RoomStatus.occupied();
      // Then
      expect(status.value).toBe(RoomStatusValue.OCCUPIED);
      expect(status.isOccupied()).toBe(true);
    });

    it("should create maintenance status", () => {
      // Given & When
      const status = RoomStatus.maintenance();
      // Then
      expect(status.value).toBe(RoomStatusValue.MAINTENANCE);
      expect(status.isInMaintenance()).toBe(true);
    });
  });

  describe("status checks", () => {
    it("should correctly identify available status", () => {
      // Given
      const status = RoomStatus.available();
      // When & Then
      expect(status.isAvailable()).toBe(true);
      expect(status.isOccupied()).toBe(false);
      expect(status.isInMaintenance()).toBe(false);
    });

    it("should correctly identify occupied status", () => {
      // Given
      const status = RoomStatus.occupied();
      // When & Then
      expect(status.isAvailable()).toBe(false);
      expect(status.isOccupied()).toBe(true);
      expect(status.isInMaintenance()).toBe(false);
    });

    it("should correctly identify maintenance status", () => {
      // Given
      const status = RoomStatus.maintenance();
      // When & Then
      expect(status.isAvailable()).toBe(false);
      expect(status.isOccupied()).toBe(false);
      expect(status.isInMaintenance()).toBe(true);
    });
  });

  describe("equals", () => {
    it("should return true for same status", () => {
      // Given
      const status1 = RoomStatus.available();
      const status2 = RoomStatus.available();
      // When & Then
      expect(status1.equals(status2)).toBe(true);
    });

    it("should return false for different status", () => {
      // Given
      const status1 = RoomStatus.available();
      const status2 = RoomStatus.occupied();
      // When & Then
      expect(status1.equals(status2)).toBe(false);
    });

    it("should compare created and factory method statuses", () => {
      // Given
      const result = RoomStatus.create("available");
      // When & Then
      expect(result.isRight()).toBe(true);
      const createdStatus = result.getOrThrow();
      const factoryStatus = RoomStatus.available();
      expect(createdStatus.equals(factoryStatus)).toBe(true);
    });
  });

  describe("toString", () => {
    it("should return the status value as string", () => {
      // Given
      const status = RoomStatus.available();
      // When & Then
      expect(status.toString()).toBe("available");
    });

    it("should return correct string for all statuses", () => {
      // Given & When & Then
      expect(RoomStatus.available().toString()).toBe("available");
      expect(RoomStatus.occupied().toString()).toBe("occupied");
      expect(RoomStatus.maintenance().toString()).toBe("maintenance");
    });
  });
});
