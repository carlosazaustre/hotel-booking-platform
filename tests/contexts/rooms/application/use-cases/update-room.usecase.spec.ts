import { givenValidRoom } from "@/test/fixtures/domain/rooms";
import { givenValidUpdateRoomDTO } from "@/test/fixtures/dto";
import {
  expectUpdateRoomErrorResult,
  expectUpdateRoomRepositoryNotCalled,
  expectFindByIdCalledWith,
  expectSaveCalledWithUpdatedRoom,
  expectSaveNotCalled,
} from "@/test/fixtures/expectations";
import { vi } from "vitest";
import type { Room } from "@/rooms/domain/entities/room";
import { RoomUpdatedEvent } from "@/rooms/domain/events/room-updated.event";
import type { RoomRepository } from "@/rooms/domain/repositories/room-repository";
import { UpdateRoomUseCase } from "@/rooms/application/use-cases/update-room.usecase";
import { RoomStatus } from "@/rooms/domain/value-objects/room-status";

describe("UpdateRoomUseCase", () => {
  const mockRoomRepository: RoomRepository = {
    save: vi.fn(),
    findById: vi.fn(),
    findByNumber: vi.fn(),
    findByType: vi.fn(),
    findAll: vi.fn(),
    matching: vi.fn(),
    deleteById: vi.fn(),
  };

  const updateRoomUseCase = new UpdateRoomUseCase(mockRoomRepository);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("execute", () => {
    it("should update a room successfully when user is admin", async () => {
      // Given
      const updateRoomDTO = givenValidUpdateRoomDTO({
        type: "suite",
        priceAmount: 299.99,
        capacity: 4,
      });
      const existingRoom = givenValidRoom();

      vi.mocked(mockRoomRepository.findById).mockResolvedValue(existingRoom);
      vi.mocked(mockRoomRepository.save).mockResolvedValue();

      // When
      const result = await updateRoomUseCase.execute(updateRoomDTO);

      // Then
      expect(result).toMatchObject({
        roomId: expect.any(String),
        roomNumber: expect.any(String),
        type: "suite",
        priceAmount: 299.99,
        capacity: 4,
        status: "available",
      });

      expectFindByIdCalledWith(mockRoomRepository, updateRoomDTO.roomId);
      expectSaveCalledWithUpdatedRoom(mockRoomRepository, { 
        type: "suite", 
        capacity: 4, 
        priceAmount: 299.99 
      });
    });

    it("should return UnauthorizedRoomUpdateError when user is not admin", async () => {
      // Given
      const updateRoomDTO = givenValidUpdateRoomDTO({ userRole: "guest" });

      // When
      const result = await updateRoomUseCase.execute(updateRoomDTO);

      // Then
      expectUpdateRoomErrorResult(result, {
        name: "UnauthorizedRoomUpdateError",
        field: "userRole",
        message: "Only administrators can update rooms",
        code: "unauthorized_room_update",
      });

      expectUpdateRoomRepositoryNotCalled(mockRoomRepository);
    });

    it("should return RoomNotFoundError when room does not exist", async () => {
      // Given
      const updateRoomDTO = givenValidUpdateRoomDTO();
      vi.mocked(mockRoomRepository.findById).mockResolvedValue(undefined);

      // When
      const result = await updateRoomUseCase.execute(updateRoomDTO);

      // Then
      expectUpdateRoomErrorResult(result, {
        name: "RoomNotFoundError",
        field: "roomId",
        message: `Room with ID ${updateRoomDTO.roomId} not found`,
        code: "room_not_found",
      });

      expectFindByIdCalledWith(mockRoomRepository, updateRoomDTO.roomId);
      expectSaveNotCalled(mockRoomRepository);
    });

    it("should return RoomCannotBeUpdatedWhileOccupiedError when room is occupied", async () => {
      // Given
      const updateRoomDTO = givenValidUpdateRoomDTO();
      const occupiedRoom = givenValidRoom();
      occupiedRoom.markAsOccupied(); // Make the room occupied

      vi.mocked(mockRoomRepository.findById).mockResolvedValue(occupiedRoom);

      // When
      const result = await updateRoomUseCase.execute(updateRoomDTO);

      // Then
      expectUpdateRoomErrorResult(result, {
        name: "RoomCannotBeUpdatedWhileOccupiedError",
        field: "roomId",
        message: `Room ${updateRoomDTO.roomId} is currently occupied and cannot be updated`,
        code: "room_cannot_be_updated_while_occupied",
      });

      expectFindByIdCalledWith(mockRoomRepository, updateRoomDTO.roomId);
      expectSaveNotCalled(mockRoomRepository);
    });

    it("should return validation error for invalid room type", async () => {
      // Given
      const updateRoomDTO = givenValidUpdateRoomDTO({ type: "invalid_type" });
      const existingRoom = givenValidRoom();

      vi.mocked(mockRoomRepository.findById).mockResolvedValue(existingRoom);

      // When
      const result = await updateRoomUseCase.execute(updateRoomDTO);

      // Then
      expectUpdateRoomErrorResult(result, {
        field: "roomType",
        message: "Invalid room type",
        code: "invalid_room_type",
      });

      expectFindByIdCalledWith(mockRoomRepository, updateRoomDTO.roomId);
      expectSaveNotCalled(mockRoomRepository);
    });

    it("should return validation error for invalid capacity", async () => {
      // Given
      const updateRoomDTO = givenValidUpdateRoomDTO({ capacity: 0 }); // Invalid capacity
      const existingRoom = givenValidRoom();

      vi.mocked(mockRoomRepository.findById).mockResolvedValue(existingRoom);

      // When
      const result = await updateRoomUseCase.execute(updateRoomDTO);

      // Then
      expectUpdateRoomErrorResult(result, {
        field: "capacity",
        message: "Capacity must be at least 1",
        code: "too_low",
      });

      expectFindByIdCalledWith(mockRoomRepository, updateRoomDTO.roomId);
      expectSaveNotCalled(mockRoomRepository);
    });

    it("should return validation error for invalid price", async () => {
      // Given
      const updateRoomDTO = givenValidUpdateRoomDTO({ priceAmount: -99.99 }); // Invalid negative price
      const existingRoom = givenValidRoom();

      vi.mocked(mockRoomRepository.findById).mockResolvedValue(existingRoom);

      // When
      const result = await updateRoomUseCase.execute(updateRoomDTO);

      // Then
      expectUpdateRoomErrorResult(result, {
        field: "amount",
        message: "Money amount must be greater than zero",
        code: "invalid_money_amount",
      });

      expectFindByIdCalledWith(mockRoomRepository, updateRoomDTO.roomId);
      expectSaveNotCalled(mockRoomRepository);
    });

    it("should return validation error for inconsistent capacity with room type", async () => {
      // Given
      const updateRoomDTO = givenValidUpdateRoomDTO({ 
        type: "single", 
        capacity: 5 // Too high for single room (max 2)
      });
      const existingRoom = givenValidRoom();

      vi.mocked(mockRoomRepository.findById).mockResolvedValue(existingRoom);

      // When
      const result = await updateRoomUseCase.execute(updateRoomDTO);

      // Then
      expectUpdateRoomErrorResult(result, {
        field: "capacity",
        message: "Capacity 5 is inconsistent with room type single",
        code: "inconsistent_capacity",
      });

      expectFindByIdCalledWith(mockRoomRepository, updateRoomDTO.roomId);
      expectSaveNotCalled(mockRoomRepository);
    });

    it("should return current room state when no updates are provided", async () => {
      // Given
      const updateRoomDTO = givenValidUpdateRoomDTO({
        type: undefined,
        priceAmount: undefined,
        priceCurrency: undefined,
        capacity: undefined,
      });
      const existingRoom = givenValidRoom();

      vi.mocked(mockRoomRepository.findById).mockResolvedValue(existingRoom);

      // When
      const result = await updateRoomUseCase.execute(updateRoomDTO);

      // Then
      expect(result).toMatchObject({
        roomId: expect.any(String),
        roomNumber: expect.any(String),
        type: existingRoom.type.value,
        priceAmount: existingRoom.price.amount,
        capacity: existingRoom.capacity.value,
        status: existingRoom.status.value,
      });

      expectFindByIdCalledWith(mockRoomRepository, updateRoomDTO.roomId);
      expectSaveNotCalled(mockRoomRepository); // No save should occur for no changes
    });

    it("should update only specific fields when provided", async () => {
      // Given
      const updateRoomDTO = givenValidUpdateRoomDTO({
        type: undefined, // Don't update type
        priceAmount: 199.99, // Only update price
        priceCurrency: undefined,
        capacity: undefined, // Don't update capacity
      });
      const existingRoom = givenValidRoom();

      vi.mocked(mockRoomRepository.findById).mockResolvedValue(existingRoom);
      vi.mocked(mockRoomRepository.save).mockResolvedValue();

      // When
      const result = await updateRoomUseCase.execute(updateRoomDTO);

      // Then
      expect(result).toMatchObject({
        roomId: expect.any(String),
        roomNumber: expect.any(String),
        type: existingRoom.type.value, // Should keep original type
        priceAmount: 199.99, // Should have new price
        capacity: existingRoom.capacity.value, // Should keep original capacity
        status: "available",
      });

      expectFindByIdCalledWith(mockRoomRepository, updateRoomDTO.roomId);
      expectSaveCalledWithUpdatedRoom(mockRoomRepository, { priceAmount: 199.99 });
    });

    it("should return RoomRepositoryError when repository throws error", async () => {
      // Given
      const updateRoomDTO = givenValidUpdateRoomDTO();
      const existingRoom = givenValidRoom();

      vi.mocked(mockRoomRepository.findById).mockResolvedValue(existingRoom);
      vi.mocked(mockRoomRepository.save).mockRejectedValue(new Error("Database connection failed"));

      // When
      const result = await updateRoomUseCase.execute(updateRoomDTO);

      // Then
      expectUpdateRoomErrorResult(result, {
        name: "RoomRepositoryError",
        field: "repository",
        message: "Room repository error: Database connection failed",
        code: "room_repository_error",
      });
    });

    it("should emit RoomUpdatedEvent when room is updated successfully", async () => {
      // Given
      const updateRoomDTO = givenValidUpdateRoomDTO({
        type: "suite",
        priceAmount: 399.99,
        capacity: 4,
      });
      const existingRoom = givenValidRoom();

      vi.mocked(mockRoomRepository.findById).mockResolvedValue(existingRoom);
      let savedRoom: Room | undefined;
      vi.mocked(mockRoomRepository.save).mockImplementation(async (room) => {
        savedRoom = room;
      });

      // When
      const result = await updateRoomUseCase.execute(updateRoomDTO);

      // Then
      expect(result).toMatchObject({
        type: "suite",
        priceAmount: 399.99,
        capacity: 4,
        status: "available",
      });

      // Check that the room has the RoomUpdatedEvent
      expect(savedRoom).toBeDefined();
      expect(savedRoom).not.toBeUndefined();
      const events = savedRoom?.pullDomainEvents() ?? [];
      expect(events).toHaveLength(1);
      expect(events[0]).toBeInstanceOf(RoomUpdatedEvent);

      const roomUpdatedEvent = events[0] as RoomUpdatedEvent;
      expect(roomUpdatedEvent.eventName()).toBe("room.updated");
      expect(roomUpdatedEvent.changes).toMatchObject({
        type: expect.objectContaining({
          previous: existingRoom.type.value,
          current: "suite",
        }),
        capacity: expect.objectContaining({
          previous: existingRoom.capacity.value,
          current: 4,
        }),
        priceAmount: expect.objectContaining({
          previous: existingRoom.price.amount,
          current: 399.99,
        }),
      });
    });

    it("should return validation error for invalid room ID", async () => {
      // Given
      const updateRoomDTO = givenValidUpdateRoomDTO({ roomId: "invalid-id" });

      // When
      const result = await updateRoomUseCase.execute(updateRoomDTO);

      // Then
      expectUpdateRoomErrorResult(result, {
        field: "id",
        message: "Invalid room id format",
        code: "invalid_room_id",
      });

      expectUpdateRoomRepositoryNotCalled(mockRoomRepository);
    });
  });
});