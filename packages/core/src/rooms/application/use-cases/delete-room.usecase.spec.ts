import { beforeEach, describe, expect, it, vi } from "vitest";
import { givenValidBooking } from "../../../_shared/fixtures/bookings";
import { givenValidRoom } from "../../../_shared/fixtures/rooms";
import type { BookingRepository } from "../../../bookings/domain/repositories/BookingRepository";
import type { RoomRepository } from "../../domain/repositories/room-repository";
import { RoomId } from "../../domain/value-objects/room-id";
import { RoomStatus } from "../../domain/value-objects/room-status";
import {
  RoomHasActiveBookingsError,
  RoomNotFoundError,
  RoomOccupiedError,
  RoomRepositoryError,
  UnauthorizedRoomDeletionError,
} from "../errors/application-room.error";
import { givenValidDeleteRoomDTO } from "../fixtures/delete-room-dto.fixtures";
import {
  expectBookingRepositoryFindAllCalled,
  expectDeleteByIdCalledWith,
  expectDeleteByIdNotCalled,
  expectErrorResult,
  expectFindByIdCalledWith,
  expectRepositoryNotCalled,
} from "../fixtures/delete-room.expectations";
import { DeleteRoomUseCase } from "./delete-room.usecase";

describe("DeleteRoomUseCase", () => {
  const mockRoomRepository: RoomRepository = {
    save: vi.fn(),
    findById: vi.fn(),
    findByNumber: vi.fn(),
    findByType: vi.fn(),
    findAll: vi.fn(),
    deleteById: vi.fn(),
  };

  const mockBookingRepository: BookingRepository = {
    save: vi.fn(),
    findById: vi.fn(),
    findByGuestId: vi.fn(),
    findByDateRange: vi.fn(),
    deleteById: vi.fn(),
    findAll: vi.fn(),
  };

  const deleteRoomUseCase = new DeleteRoomUseCase(mockRoomRepository, mockBookingRepository);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("execute", () => {
    it("should delete a room successfully when user is admin and room has no conflicts", async () => {
      // Given
      const deleteRoomDTO = givenValidDeleteRoomDTO();
      const room = givenValidRoom({
        id: RoomId.generate(deleteRoomDTO.roomId).getOrThrow(),
        status: RoomStatus.available(),
      });

      vi.mocked(mockRoomRepository.findById).mockResolvedValue(room);
      vi.mocked(mockBookingRepository.findAll).mockResolvedValue([]);
      vi.mocked(mockRoomRepository.deleteById).mockResolvedValue(true);

      // When
      const result = await deleteRoomUseCase.execute(deleteRoomDTO);

      // Then
      expect(result).toMatchObject({
        success: true,
        roomId: deleteRoomDTO.roomId,
        roomNumber: room.number.value,
      });

      expectFindByIdCalledWith(mockRoomRepository, deleteRoomDTO.roomId);
      expectBookingRepositoryFindAllCalled(mockBookingRepository);
      expectDeleteByIdCalledWith(mockRoomRepository, deleteRoomDTO.roomId);
    });

    it("should return UnauthorizedRoomDeletionError when user is not admin", async () => {
      // Given
      const deleteRoomDTO = givenValidDeleteRoomDTO({ userRole: "guest" });

      // When
      const result = await deleteRoomUseCase.execute(deleteRoomDTO);

      // Then
      expectErrorResult(result, {
        name: "UnauthorizedRoomDeletionError",
        field: "userRole",
        message: "Only administrators can delete rooms",
        code: "unauthorized_room_deletion",
      });

      expectRepositoryNotCalled(mockRoomRepository);
    });

    it("should return RoomNotFoundError when room does not exist", async () => {
      // Given
      const deleteRoomDTO = givenValidDeleteRoomDTO();
      vi.mocked(mockRoomRepository.findById).mockResolvedValue(undefined);

      // When
      const result = await deleteRoomUseCase.execute(deleteRoomDTO);

      // Then
      expectErrorResult(result, {
        name: "RoomNotFoundError",
        field: "roomId",
        message: `Room with ID ${deleteRoomDTO.roomId} not found`,
        code: "room_not_found",
      });

      expectFindByIdCalledWith(mockRoomRepository, deleteRoomDTO.roomId);
      expectDeleteByIdNotCalled(mockRoomRepository);
    });

    it("should return RoomOccupiedError when room is occupied", async () => {
      // Given
      const deleteRoomDTO = givenValidDeleteRoomDTO();
      const room = givenValidRoom({
        id: RoomId.generate(deleteRoomDTO.roomId).getOrThrow(),
        status: RoomStatus.occupied(),
      });

      vi.mocked(mockRoomRepository.findById).mockResolvedValue(room);

      // When
      const result = await deleteRoomUseCase.execute(deleteRoomDTO);

      // Then
      expectErrorResult(result, {
        name: "RoomOccupiedError",
        field: "roomId",
        message: `Room ${deleteRoomDTO.roomId} is currently occupied and cannot be deleted`,
        code: "room_occupied",
      });

      expectFindByIdCalledWith(mockRoomRepository, deleteRoomDTO.roomId);
      expectDeleteByIdNotCalled(mockRoomRepository);
    });

    it("should return RoomHasActiveBookingsError when room has active bookings", async () => {
      // Given
      const deleteRoomDTO = givenValidDeleteRoomDTO();
      const roomId = RoomId.generate(deleteRoomDTO.roomId).getOrThrow();
      const room = givenValidRoom({
        id: roomId,
        status: RoomStatus.available(),
      });

      // Create a booking with this room that is confirmed and in the future
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 7);

      const booking = givenValidBooking({
        roomIds: [roomId],
        status: "confirmed",
        checkOut: futureDate,
      });

      vi.mocked(mockRoomRepository.findById).mockResolvedValue(room);
      vi.mocked(mockBookingRepository.findAll).mockResolvedValue([booking]);

      // When
      const result = await deleteRoomUseCase.execute(deleteRoomDTO);

      // Then
      expectErrorResult(result, {
        name: "RoomHasActiveBookingsError",
        field: "roomId",
        message: `Room ${deleteRoomDTO.roomId} has active or future bookings and cannot be deleted`,
        code: "room_has_active_bookings",
      });

      expectFindByIdCalledWith(mockRoomRepository, deleteRoomDTO.roomId);
      expectBookingRepositoryFindAllCalled(mockBookingRepository);
      expectDeleteByIdNotCalled(mockRoomRepository);
    });

    it("should return RoomRepositoryError when repository delete fails", async () => {
      // Given
      const deleteRoomDTO = givenValidDeleteRoomDTO();
      const room = givenValidRoom({
        id: RoomId.generate(deleteRoomDTO.roomId).getOrThrow(),
        status: RoomStatus.available(),
      });

      vi.mocked(mockRoomRepository.findById).mockResolvedValue(room);
      vi.mocked(mockBookingRepository.findAll).mockResolvedValue([]);
      vi.mocked(mockRoomRepository.deleteById).mockResolvedValue(false);

      // When
      const result = await deleteRoomUseCase.execute(deleteRoomDTO);

      // Then
      expectErrorResult(result, {
        name: "RoomRepositoryError",
        field: "repository",
        message: "Room repository error: Failed to delete room",
        code: "room_repository_error",
      });
    });

    it("should return RoomRepositoryError when repository throws error", async () => {
      // Given
      const deleteRoomDTO = givenValidDeleteRoomDTO();
      const room = givenValidRoom({
        id: RoomId.generate(deleteRoomDTO.roomId).getOrThrow(),
        status: RoomStatus.available(),
      });

      vi.mocked(mockRoomRepository.findById).mockResolvedValue(room);
      vi.mocked(mockBookingRepository.findAll).mockResolvedValue([]);
      vi.mocked(mockRoomRepository.deleteById).mockRejectedValue(new Error("Database connection failed"));

      // When
      const result = await deleteRoomUseCase.execute(deleteRoomDTO);

      // Then
      expectErrorResult(result, {
        name: "RoomRepositoryError",
        field: "repository",
        message: "Room repository error: Database connection failed",
        code: "room_repository_error",
      });
    });

    it("should allow deletion when room has only cancelled bookings", async () => {
      // Given
      const deleteRoomDTO = givenValidDeleteRoomDTO();
      const roomId = RoomId.generate(deleteRoomDTO.roomId).getOrThrow();
      const room = givenValidRoom({
        id: roomId,
        status: RoomStatus.available(),
      });

      // Create a cancelled booking with this room
      const booking = givenValidBooking({
        roomIds: [roomId],
        status: "cancelled",
      });

      vi.mocked(mockRoomRepository.findById).mockResolvedValue(room);
      vi.mocked(mockBookingRepository.findAll).mockResolvedValue([booking]);
      vi.mocked(mockRoomRepository.deleteById).mockResolvedValue(true);

      // When
      const result = await deleteRoomUseCase.execute(deleteRoomDTO);

      // Then
      expect(result).toMatchObject({
        success: true,
        roomId: deleteRoomDTO.roomId,
        roomNumber: room.number.value,
      });
    });

    it("should allow deletion when room has only past bookings", async () => {
      // Given
      const deleteRoomDTO = givenValidDeleteRoomDTO();
      const roomId = RoomId.generate(deleteRoomDTO.roomId).getOrThrow();
      const room = givenValidRoom({
        id: roomId,
        status: RoomStatus.available(),
      });

      // Create a past booking that has checked out
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 7);

      const booking = givenValidBooking({
        roomIds: [roomId],
        status: "checked_out",
        checkOut: pastDate,
      });

      vi.mocked(mockRoomRepository.findById).mockResolvedValue(room);
      vi.mocked(mockBookingRepository.findAll).mockResolvedValue([booking]);
      vi.mocked(mockRoomRepository.deleteById).mockResolvedValue(true);

      // When
      const result = await deleteRoomUseCase.execute(deleteRoomDTO);

      // Then
      expect(result).toMatchObject({
        success: true,
        roomId: deleteRoomDTO.roomId,
        roomNumber: room.number.value,
      });
    });
  });
});
