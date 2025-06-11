import { givenValidRoom } from "@/test/fixtures/domain/rooms";
import { givenValidCreateRoomDTO } from "@/test/fixtures/dto";
import {
  expectCreateRoomErrorResult,
  expectCreateRoomRepositoryNotCalled,
  expectFindByNumberCalledWith,
  expectSaveCalledWithRoom,
  expectSaveNotCalled,
} from "@/test/fixtures/expectations";
import { vi } from "vitest";
import type { Room } from "@/rooms/domain/entities/room";
import { RoomCreatedEvent } from "@/rooms/domain/events/room-created.event";
import type { RoomRepository } from "@/rooms/domain/repositories/room-repository";
import { CreateRoomUseCase } from "@/rooms/application/use-cases/create-room.usecase";

describe("CreateRoomUseCase", () => {
  const mockRoomRepository: RoomRepository = {
    save: vi.fn(),
    findById: vi.fn(),
    findByNumber: vi.fn(),
    findByType: vi.fn(),
    findAll: vi.fn(),
    matching: vi.fn(),
    deleteById: vi.fn(),
  };

  const createRoomUseCase = new CreateRoomUseCase(mockRoomRepository);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("execute", () => {
    it("should create a room successfully when user is admin", async () => {
      // Given
      const createRoomDTO = givenValidCreateRoomDTO();

      vi.mocked(mockRoomRepository.findByNumber).mockResolvedValue(undefined);
      vi.mocked(mockRoomRepository.save).mockResolvedValue();

      // When
      const result = await createRoomUseCase.execute(createRoomDTO);

      // Then
      expect(result).toMatchObject({
        roomId: expect.any(String),
        roomNumber: "101",
        type: "single",
        capacity: 2,
        status: "available",
      });

      expectFindByNumberCalledWith(mockRoomRepository, "101");
      expectSaveCalledWithRoom(mockRoomRepository, { number: "101", type: "single", capacity: 2 });
    });

    it("should return UnauthorizedRoomCreationError when user is not admin", async () => {
      // Given
      const createRoomDTO = givenValidCreateRoomDTO({ userRole: "guest" });

      // When
      const result = await createRoomUseCase.execute(createRoomDTO);

      // Then
      expectCreateRoomErrorResult(result, {
        name: "UnauthorizedRoomCreationError",
        field: "userRole",
        message: "Only administrators can create rooms",
        code: "unauthorized_room_creation",
      });

      expectCreateRoomRepositoryNotCalled(mockRoomRepository);
    });

    it("should return RoomNumberAlreadyExistsError when room number already exists", async () => {
      // Given
      const createRoomDTO = givenValidCreateRoomDTO();
      const existingRoom = givenValidRoom();
      vi.mocked(mockRoomRepository.findByNumber).mockResolvedValue(existingRoom);

      // When
      const result = await createRoomUseCase.execute(createRoomDTO);

      // Then
      expectCreateRoomErrorResult(result, {
        name: "RoomNumberAlreadyExistsError",
        field: "number",
        message: `Room number ${createRoomDTO.roomNumber} already exists`,
        code: "room_number_already_exists",
      });

      expectFindByNumberCalledWith(mockRoomRepository, "101");
      expectSaveNotCalled(mockRoomRepository);
    });

    it("should return validation error for invalid room number", async () => {
      // Given
      const createRoomDTO = givenValidCreateRoomDTO({ roomNumber: "" }); // Invalid empty room number

      // When
      const result = await createRoomUseCase.execute(createRoomDTO);

      // Then
      expectCreateRoomErrorResult(result, {
        field: "roomNumber",
        message: "Room number is required",
        code: "required",
      });

      expectCreateRoomRepositoryNotCalled(mockRoomRepository);
    });

    it("should return validation error for invalid room type", async () => {
      // Given
      const createRoomDTO = givenValidCreateRoomDTO({ type: "invalid_type", roomNumber: "999" });
      vi.mocked(mockRoomRepository.findByNumber).mockResolvedValueOnce(undefined); // Room doesn't exist

      // When
      const result = await createRoomUseCase.execute(createRoomDTO);

      // Then
      expectCreateRoomErrorResult(result, {
        field: "roomType",
        message: "Invalid room type",
        code: "invalid_room_type",
      });

      expectCreateRoomRepositoryNotCalled(mockRoomRepository);
    });

    it("should return validation error for invalid capacity", async () => {
      // Given
      const createRoomDTO = givenValidCreateRoomDTO({ capacity: 0, roomNumber: "998" }); // Invalid capacity
      vi.mocked(mockRoomRepository.findByNumber).mockResolvedValueOnce(undefined); // Room doesn't exist

      // When
      const result = await createRoomUseCase.execute(createRoomDTO);

      // Then
      expectCreateRoomErrorResult(result, {
        field: "capacity",
        message: "Capacity must be at least 1",
        code: "too_low",
      });

      expectCreateRoomRepositoryNotCalled(mockRoomRepository);
    });

    it("should return validation error for invalid price", async () => {
      // Given
      const createRoomDTO = givenValidCreateRoomDTO({ priceAmount: -99.99, roomNumber: "997" }); // Invalid negative price
      vi.mocked(mockRoomRepository.findByNumber).mockResolvedValueOnce(undefined); // Room doesn't exist

      // When
      const result = await createRoomUseCase.execute(createRoomDTO);

      // Then
      expectCreateRoomErrorResult(result, {
        field: "amount",
        message: "Money amount must be greater than zero",
        code: "invalid_money_amount",
      });

      expectCreateRoomRepositoryNotCalled(mockRoomRepository);
    });

    it("should return validation error for inconsistent capacity with room type", async () => {
      // Given
      const createRoomDTO = givenValidCreateRoomDTO({ capacity: 3 }); // Too high for single room (max 2)
      vi.mocked(mockRoomRepository.findByNumber).mockResolvedValue(undefined);

      // When
      const result = await createRoomUseCase.execute(createRoomDTO);

      // Then
      expectCreateRoomErrorResult(result, {
        field: "capacity",
        message: "Capacity 3 is inconsistent with room type single",
        code: "inconsistent_capacity",
      });

      expectCreateRoomRepositoryNotCalled(mockRoomRepository);
    });

    it("should return RoomRepositoryError when repository throws error", async () => {
      // Given
      const createRoomDTO = givenValidCreateRoomDTO();

      vi.mocked(mockRoomRepository.findByNumber).mockResolvedValue(undefined);
      vi.mocked(mockRoomRepository.save).mockRejectedValue(new Error("Database connection failed"));

      // When
      const result = await createRoomUseCase.execute(createRoomDTO);

      // Then
      expectCreateRoomErrorResult(result, {
        name: "RoomRepositoryError",
        field: "repository",
        message: "Room repository error: Database connection failed",
        code: "room_repository_error",
      });
    });

    it("should emit RoomCreatedEvent when room is created successfully", async () => {
      // Given
      const createRoomDTO = givenValidCreateRoomDTO({
        roomNumber: "101",
        type: "double",
        priceAmount: 199.99,
        capacity: 3,
      });

      vi.mocked(mockRoomRepository.findByNumber).mockResolvedValue(undefined);
      let savedRoom: Room | undefined;
      vi.mocked(mockRoomRepository.save).mockImplementation(async (room) => {
        savedRoom = room;
      });

      // When
      const result = await createRoomUseCase.execute(createRoomDTO);

      // Then
      expect(result).toMatchObject({
        roomNumber: "101",
        type: "double",
        capacity: 3,
        status: "available",
      });

      // Check that the room has the RoomCreatedEvent
      expect(savedRoom).toBeDefined();
      expect(savedRoom).not.toBeUndefined();
      const events = savedRoom?.pullDomainEvents() ?? [];
      expect(events).toHaveLength(1);
      expect(events[0]).toBeInstanceOf(RoomCreatedEvent);

      const roomCreatedEvent = events[0] as RoomCreatedEvent;
      expect(roomCreatedEvent.eventName()).toBe("room.created");
      expect(roomCreatedEvent.roomNumber.value).toBe("101");
      expect(roomCreatedEvent.roomType).toBe("double");
      expect(roomCreatedEvent.capacity).toBe(3);
    });
  });
});
