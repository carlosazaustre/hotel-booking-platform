import type { BookingRepository } from "@/bookings/domain/repositories/BookingRepository";
import { RoomAvailabilityService } from "@/bookings/domain/services/availability.service";
import { Booking } from "@/bookings/domain/entities/booking";
import type { RoomRepository } from "@/rooms/domain/repositories/room-repository";
import { givenAvailableRoom, givenValidRoomId, givenValidRoom } from "@/test/fixtures/domain/rooms";
import { givenValidBookingProps } from "@/test/fixtures/domain/bookings";
import { givenMockedBookingRepository } from "@/test/mocks/booking-repository.mock";
import { givenMockedRoomRepository } from "@/test/mocks/room-repository.mock";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DateRange } from "@/bookings/domain/value-objects/date-range";

describe("RoomAvailabilityService", () => {
  let bookingRepository: BookingRepository;
  let roomRepository: RoomRepository;
  let availabilityService: RoomAvailabilityService;

  beforeEach(() => {
    bookingRepository = givenMockedBookingRepository();
    roomRepository = givenMockedRoomRepository();
    availabilityService = new RoomAvailabilityService(bookingRepository, roomRepository);
  });

  describe("checkRoomAvailability", () => {
    it("should return false when room does not exist", async () => {
      // Given
      const roomId = givenValidRoomId();
      const dateRange = DateRange.create(new Date("2024-06-01"), new Date("2024-06-05")).getRight();
      
      vi.mocked(roomRepository.findById).mockResolvedValueOnce(undefined);

      // When
      const result = await availabilityService.checkRoomAvailability(roomId, dateRange);

      // Then
      expect(result).toBe(false);
      expect(roomRepository.findById).toHaveBeenCalledWith(roomId);
    });

    it("should return false when room is in maintenance", async () => {
      // Given
      const room = givenValidRoom({ status: "maintenance" });
      const dateRange = DateRange.create(new Date("2024-06-01"), new Date("2024-06-05")).getRight();
      
      vi.mocked(roomRepository.findById).mockResolvedValueOnce(room);

      // When
      const result = await availabilityService.checkRoomAvailability(room.id, dateRange);

      // Then
      expect(result).toBe(false);
      expect(roomRepository.findById).toHaveBeenCalledWith(room.id);
    });

    it("should return true when room exists, is available and no bookings exist", async () => {
      // Given
      const room = givenAvailableRoom();
      const dateRange = DateRange.create(new Date("2024-06-01"), new Date("2024-06-05")).getRight();
      
      vi.mocked(roomRepository.findById).mockResolvedValueOnce(room);
      vi.mocked(bookingRepository.findByDateRange).mockResolvedValueOnce(undefined);

      // When
      const result = await availabilityService.checkRoomAvailability(room.id, dateRange);

      // Then
      expect(result).toBe(true);
      expect(roomRepository.findById).toHaveBeenCalledWith(room.id);
      expect(bookingRepository.findByDateRange).toHaveBeenCalledWith(dateRange);
    });

    it("should return true when room exists, is available and no overlapping bookings exist", async () => {
      // Given
      const room = givenAvailableRoom();
      const requestedDateRange = DateRange.create(new Date("2024-06-01"), new Date("2024-06-05")).getRight();
      
      // Create a booking that doesn't overlap (ends before requested period starts)
      const nonOverlappingBooking = Booking.create(givenValidBookingProps({
        roomIds: [room.id.value],
        checkInDate: new Date("2024-05-20"),
        checkOutDate: new Date("2024-05-31"), // Ends before requested period
      })).getRight();
      
      vi.mocked(roomRepository.findById).mockResolvedValueOnce(room);
      vi.mocked(bookingRepository.findByDateRange).mockResolvedValueOnce([nonOverlappingBooking]);

      // When
      const result = await availabilityService.checkRoomAvailability(room.id, requestedDateRange);

      // Then
      expect(result).toBe(true);
    });

    it("should return false when room has overlapping booking", async () => {
      // Given
      const room = givenAvailableRoom();
      const requestedDateRange = DateRange.create(new Date("2024-06-01"), new Date("2024-06-05")).getRight();
      
      // Create a booking that overlaps with requested period
      const overlappingBooking = Booking.create(givenValidBookingProps({
        roomIds: [room.id.value],
        checkInDate: new Date("2024-05-30"),
        checkOutDate: new Date("2024-06-03"), // Overlaps with requested period
      })).getRight();
      
      vi.mocked(roomRepository.findById).mockResolvedValueOnce(room);
      vi.mocked(bookingRepository.findByDateRange).mockResolvedValueOnce([overlappingBooking]);

      // When
      const result = await availabilityService.checkRoomAvailability(room.id, requestedDateRange);

      // Then
      expect(result).toBe(false);
    });

    it("should return true when room has overlapping booking but it is cancelled", async () => {
      // Given
      const room = givenAvailableRoom();
      const requestedDateRange = DateRange.create(new Date("2024-06-01"), new Date("2024-06-05")).getRight();
      
      // Create a cancelled booking that would overlap
      const cancelledBooking = Booking.create(givenValidBookingProps({
        roomIds: [room.id.value],
        checkInDate: new Date("2024-05-30"),
        checkOutDate: new Date("2024-06-03"),
        status: "cancelled",
      })).getRight();
      
      vi.mocked(roomRepository.findById).mockResolvedValueOnce(room);
      vi.mocked(bookingRepository.findByDateRange).mockResolvedValueOnce([cancelledBooking]);

      // When
      const result = await availabilityService.checkRoomAvailability(room.id, requestedDateRange);

      // Then
      expect(result).toBe(true);
    });

    it("should return true when room has booking for different room", async () => {
      // Given
      const room = givenAvailableRoom();
      const otherRoom = givenAvailableRoom({ id: "123e4567-e89b-12d3-a456-426614174999" });
      const requestedDateRange = DateRange.create(new Date("2024-06-01"), new Date("2024-06-05")).getRight();
      
      // Create a booking for a different room
      const bookingForOtherRoom = Booking.create(givenValidBookingProps({
        roomIds: [otherRoom.id.value],
        checkInDate: new Date("2024-05-30"),
        checkOutDate: new Date("2024-06-03"),
      })).getRight();
      
      vi.mocked(roomRepository.findById).mockResolvedValueOnce(room);
      vi.mocked(bookingRepository.findByDateRange).mockResolvedValueOnce([bookingForOtherRoom]);

      // When
      const result = await availabilityService.checkRoomAvailability(room.id, requestedDateRange);

      // Then
      expect(result).toBe(true);
    });
  });

  describe("findAvailableRooms", () => {
    it("should return empty array when no rooms exist", async () => {
      // Given
      const dateRange = DateRange.create(new Date("2024-06-01"), new Date("2024-06-05")).getRight();
      
      vi.mocked(roomRepository.findAll).mockResolvedValueOnce([]);

      // When
      const result = await availabilityService.findAvailableRooms(dateRange);

      // Then
      expect(result).toEqual([]);
      expect(roomRepository.findAll).toHaveBeenCalled();
    });

    it("should exclude rooms in maintenance", async () => {
      // Given
      const availableRoom = givenAvailableRoom();
      const maintenanceRoom = givenValidRoom({ status: "maintenance" });
      const dateRange = DateRange.create(new Date("2024-06-01"), new Date("2024-06-05")).getRight();
      
      vi.mocked(roomRepository.findAll).mockResolvedValueOnce([availableRoom, maintenanceRoom]);
      vi.mocked(roomRepository.findById).mockResolvedValue(availableRoom);
      vi.mocked(bookingRepository.findByDateRange).mockResolvedValue(undefined);

      // When
      const result = await availabilityService.findAvailableRooms(dateRange);

      // Then
      expect(result).toEqual([availableRoom.id]);
      expect(roomRepository.findById).toHaveBeenCalledTimes(1); // Only called for available room
    });

    it("should return available rooms without bookings", async () => {
      // Given
      const room1 = givenAvailableRoom();
      const room2 = givenAvailableRoom();
      const dateRange = DateRange.create(new Date("2024-06-01"), new Date("2024-06-05")).getRight();
      
      vi.mocked(roomRepository.findAll).mockResolvedValueOnce([room1, room2]);
      vi.mocked(roomRepository.findById)
        .mockResolvedValueOnce(room1)
        .mockResolvedValueOnce(room2);
      vi.mocked(bookingRepository.findByDateRange).mockResolvedValue(undefined);

      // When
      const result = await availabilityService.findAvailableRooms(dateRange);

      // Then
      expect(result).toEqual([room1.id, room2.id]);
    });
  });
});