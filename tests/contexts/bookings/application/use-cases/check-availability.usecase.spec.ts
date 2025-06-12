import { CheckAvailabilityUseCase } from "@/bookings/application/use-cases/check-availability.usecase";
import type { AvailabilityService } from "@/bookings/domain/services/availability.service";
import type { ValidationError } from "@/shared/validation/validation-error";
import { givenValidRoomId } from "@/test/fixtures/domain/rooms";
import { givenMockedAvailabilityService, givenAvailabilityServiceReturns, givenAvailableRoomsReturns } from "@/test/mocks/availability-service.mock";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CheckAvailabilityDTO } from "@/bookings/application/dtos/check-availability.dto";

describe("CheckAvailabilityUseCase", () => {
  let availabilityService: AvailabilityService;
  let useCase: CheckAvailabilityUseCase;

  beforeEach(() => {
    availabilityService = givenMockedAvailabilityService();
    useCase = new CheckAvailabilityUseCase(availabilityService);
  });

  describe("successful availability check", () => {
    it("should check availability for all rooms when no room ID provided", async () => {
      // Given
      const dto: CheckAvailabilityDTO = {
        checkInDate: "2024-06-01",
        checkOutDate: "2024-06-05",
      };

      const roomId1 = givenValidRoomId();
      const roomId2 = givenValidRoomId();
      givenAvailableRoomsReturns(availabilityService, [roomId1, roomId2]);

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).toEqual({
        availableRoomIds: [roomId1.value, roomId2.value],
        dateRange: {
          checkIn: "2024-06-01T00:00:00.000Z",
          checkOut: "2024-06-05T00:00:00.000Z",
        },
      });
      expect(availabilityService.findAvailableRooms).toHaveBeenCalled();
    });

    it("should check specific room availability when room ID provided", async () => {
      // Given
      const roomId = givenValidRoomId();
      const dto: CheckAvailabilityDTO = {
        checkInDate: "2024-06-01",
        checkOutDate: "2024-06-05",
        roomId: roomId.value,
      };

      const availableRoomIds = [roomId];
      givenAvailabilityServiceReturns(availabilityService, true);
      givenAvailableRoomsReturns(availabilityService, availableRoomIds);

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).toEqual({
        isAvailable: true,
        availableRoomIds: [roomId.value],
        dateRange: {
          checkIn: "2024-06-01T00:00:00.000Z",
          checkOut: "2024-06-05T00:00:00.000Z",
        },
      });
      expect(availabilityService.checkRoomAvailability).toHaveBeenCalledWith(roomId, expect.any(Object));
      expect(availabilityService.findAvailableRooms).toHaveBeenCalled();
    });

    it("should return false for specific room that is not available", async () => {
      // Given
      const roomId = givenValidRoomId();
      const dto: CheckAvailabilityDTO = {
        checkInDate: "2024-06-01",
        checkOutDate: "2024-06-05",
        roomId: roomId.value,
      };

      givenAvailabilityServiceReturns(availabilityService, false);
      givenAvailableRoomsReturns(availabilityService, []);

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).toEqual({
        isAvailable: false,
        availableRoomIds: [],
        dateRange: {
          checkIn: "2024-06-01T00:00:00.000Z",
          checkOut: "2024-06-05T00:00:00.000Z",
        },
      });
    });

    it("should return empty array when no rooms are available", async () => {
      // Given
      const dto: CheckAvailabilityDTO = {
        checkInDate: "2024-06-01",
        checkOutDate: "2024-06-05",
      };

      givenAvailableRoomsReturns(availabilityService, []);

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).toEqual({
        availableRoomIds: [],
        dateRange: {
          checkIn: "2024-06-01T00:00:00.000Z",
          checkOut: "2024-06-05T00:00:00.000Z",
        },
      });
    });
  });

  describe("validation errors", () => {
    it("should return error when invalid date range provided", async () => {
      // Given
      const dto: CheckAvailabilityDTO = {
        checkInDate: "2024-06-05",
        checkOutDate: "2024-06-01", // Check-out before check-in
      };

      // When
      const result = await useCase.execute(dto);

      // Then
      expect((result as ValidationError).name).toBe("ApplicationInvalidBookingDataError");
      expect(availabilityService.findAvailableRooms).not.toHaveBeenCalled();
    });

    it("should return error when invalid room ID provided", async () => {
      // Given
      const dto: CheckAvailabilityDTO = {
        checkInDate: "2024-06-01",
        checkOutDate: "2024-06-05",
        roomId: "invalid-room-id",
      };

      // When
      const result = await useCase.execute(dto);

      // Then
      expect((result as ValidationError).name).toBe("ApplicationInvalidBookingDataError");
      expect(availabilityService.checkRoomAvailability).not.toHaveBeenCalled();
      expect(availabilityService.findAvailableRooms).not.toHaveBeenCalled();
    });

    it("should return error when invalid date format provided", async () => {
      // Given
      const dto: CheckAvailabilityDTO = {
        checkInDate: "invalid-date",
        checkOutDate: "2024-06-05",
      };

      // When
      const result = await useCase.execute(dto);

      // Then
      expect((result as ValidationError).name).toBe("ApplicationInvalidBookingDataError");
      expect(availabilityService.findAvailableRooms).not.toHaveBeenCalled();
    });
  });

  describe("error handling", () => {
    it("should handle domain service errors", async () => {
      // Given
      const dto: CheckAvailabilityDTO = {
        checkInDate: "2024-06-01",
        checkOutDate: "2024-06-05",
      };

      vi.mocked(availabilityService.findAvailableRooms).mockRejectedValueOnce(new Error("Database error"));

      // When
      const result = await useCase.execute(dto);

      // Then
      expect((result as ValidationError).name).toBe("ApplicationInvalidBookingDataError");
    });
  });
});