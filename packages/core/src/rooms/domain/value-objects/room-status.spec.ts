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
      const result = RoomStatus.create(validStatus);
      // Then
      expect(Array.isArray(result)).toBe(false);
      const status = result as RoomStatus;
      expect(status).toBeInstanceOf(RoomStatus);
      expect(status.value).toBeDefined();
      expect(status.value).toBe(RoomStatusValue.AVAILABLE);
    });

    it("should create a room status from a string", () => {
      // Given
      const validStatus = givenValidRoomStatusLowerCase();
      // When
      const result = RoomStatus.create(validStatus);
      // Then
      expect(Array.isArray(result)).toBe(false);
      const status = result as RoomStatus;
      expect(status).toBeInstanceOf(RoomStatus);
      expect(status.value).toBeDefined();
      expect(status.value).toBe(RoomStatusValue.MAINTENANCE);
    });

    it("should return error for invalid status", () => {
      // Given
      const invalidStatus = givenInvalidRoomStatus();
      // When
      const result = RoomStatus.create(invalidStatus);
      // Then
      expect(Array.isArray(result)).toBe(true);
      if (Array.isArray(result)) {
        expect(result.length).toBe(1);
        expect(result[0].name).toBe("InvalidRoomStatusError");
        expect(result[0].field).toBe("status");
        expect(result[0].message).toBe("invalid");
      }
    });

    it("should accept all valid status values", () => {
      const validStatuses = ["available", "occupied", "maintenance"];

      for (const value of validStatuses) {
        const status = RoomStatus.create(value);
        expect(status).toBeInstanceOf(RoomStatus);
      }
    });
  });

  describe("factory methods", () => {
    it("should create available status", () => {
      const status = RoomStatus.available();
      expect(status.value).toBe(RoomStatusValue.AVAILABLE);
      expect(status.isAvailable()).toBe(true);
    });

    it("should create occupied status", () => {
      const status = RoomStatus.occupied();
      expect(status.value).toBe(RoomStatusValue.OCCUPIED);
      expect(status.isOccupied()).toBe(true);
    });

    it("should create maintenance status", () => {
      const status = RoomStatus.maintenance();
      expect(status.value).toBe(RoomStatusValue.MAINTENANCE);
      expect(status.isInMaintenance()).toBe(true);
    });
  });

  describe("status checks", () => {
    it("should correctly identify available status", () => {
      const status = RoomStatus.available();
      expect(status.isAvailable()).toBe(true);
      expect(status.isOccupied()).toBe(false);
      expect(status.isInMaintenance()).toBe(false);
    });

    it("should correctly identify occupied status", () => {
      const status = RoomStatus.occupied();
      expect(status.isAvailable()).toBe(false);
      expect(status.isOccupied()).toBe(true);
      expect(status.isInMaintenance()).toBe(false);
    });

    it("should correctly identify maintenance status", () => {
      const status = RoomStatus.maintenance();
      expect(status.isAvailable()).toBe(false);
      expect(status.isOccupied()).toBe(false);
      expect(status.isInMaintenance()).toBe(true);
    });
  });

  describe("equals", () => {
    it("should return true for same status", () => {
      const status1 = RoomStatus.available();
      const status2 = RoomStatus.available();

      expect(status1.equals(status2)).toBe(true);
    });

    it("should return false for different status", () => {
      const status1 = RoomStatus.available();
      const status2 = RoomStatus.occupied();

      expect(status1.equals(status2)).toBe(false);
    });
  });

  describe("toString", () => {
    it("should return the status value as string", () => {
      const status = RoomStatus.available();
      expect(status.toString()).toBe("available");
    });
  });
});
