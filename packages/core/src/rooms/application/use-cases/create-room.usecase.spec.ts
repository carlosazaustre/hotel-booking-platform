import { beforeEach, describe, expect, it, vi } from "vitest";
import { givenValidRoom } from "../../../_shared/fixtures/rooms";
import { Money, MoneyCurrencyValue } from "../../../_shared/value-objects/money";
import type { Room } from "../../domain/entities/room";
import { RoomCreatedEvent } from "../../domain/events/room-created.event";
import type { RoomRepository } from "../../domain/repositories/room-repository";
import { RoomNumber } from "../../domain/value-objects/room-number";
import type { CreateRoomDTO } from "../dtos/create-room.dto";
import {
  RoomNumberAlreadyExistsError,
  RoomRepositoryError,
  UnauthorizedRoomCreationError,
} from "../errors/application-room.error";
import { CreateRoomUseCase } from "./create-room.usecase";

// Test data builders
interface CreateRoomDTOOverrides {
  number?: string;
  type?: string;
  priceAmount?: number;
  priceCurrency?: string;
  capacity?: number;
  userRole?: string;
}

function givenValidCreateRoomDTO(overrides: CreateRoomDTOOverrides = {}): CreateRoomDTO {
  return {
    number: overrides.number ?? "101",
    type: overrides.type ?? "single",
    priceAmount: overrides.priceAmount ?? 99.99,
    priceCurrency: overrides.priceCurrency ?? "USD",
    capacity: overrides.capacity ?? 2,
    userRole: overrides.userRole ?? "admin",
  };
}

// Test expectation helpers
function expectRepositoryNotCalled(mockRepository: RoomRepository) {
  expect(mockRepository.findByNumber).not.toHaveBeenCalled();
  expect(mockRepository.save).not.toHaveBeenCalled();
}

function expectFindByNumberCalledWith(mockRepository: RoomRepository, roomNumber: string) {
  expect(mockRepository.findByNumber).toHaveBeenCalledWith(expect.objectContaining({ value: roomNumber }));
}

function expectSaveNotCalled(mockRepository: RoomRepository) {
  expect(mockRepository.save).not.toHaveBeenCalled();
}

function expectSaveCalledWithRoom(
  mockRepository: RoomRepository,
  expectedRoom: Partial<{ number: string; type: string; capacity: number }>,
) {
  expect(mockRepository.save).toHaveBeenCalledWith(
    expect.objectContaining({
      number: expect.objectContaining({ value: expectedRoom.number }),
      type: expect.objectContaining({ value: expectedRoom.type }),
      capacity: expect.objectContaining({ value: expectedRoom.capacity }),
    }),
  );
}

function expectErrorResult(
  result: unknown,
  expectedError: { name?: string; field: string; message: string; code: string },
) {
  expect(result).toMatchObject(expectedError);
}

describe("CreateRoomUseCase", () => {
  const mockRoomRepository: RoomRepository = {
    save: vi.fn(),
    findById: vi.fn(),
    findByNumber: vi.fn(),
    findByType: vi.fn(),
    findAll: vi.fn(),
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
        number: "101",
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
      expectErrorResult(result, {
        name: "UnauthorizedRoomCreationError",
        field: "userRole",
        message: "Only administrators can create rooms",
        code: "unauthorized_room_creation",
      });

      expectRepositoryNotCalled(mockRoomRepository);
    });

    it("should return RoomNumberAlreadyExistsError when room number already exists", async () => {
      // Given
      const createRoomDTO = givenValidCreateRoomDTO();
      const existingRoom = givenValidRoom();
      vi.mocked(mockRoomRepository.findByNumber).mockResolvedValue(existingRoom);

      // When
      const result = await createRoomUseCase.execute(createRoomDTO);

      // Then
      expectErrorResult(result, {
        name: "RoomNumberAlreadyExistsError",
        field: "number",
        message: "Room number 101 already exists",
        code: "room_number_already_exists",
      });

      expectFindByNumberCalledWith(mockRoomRepository, "101");
      expectSaveNotCalled(mockRoomRepository);
    });

    it("should return validation error for invalid room number", async () => {
      // Given
      const createRoomDTO = givenValidCreateRoomDTO({ number: "" }); // Invalid empty room number

      // When
      const result = await createRoomUseCase.execute(createRoomDTO);

      // Then
      expectErrorResult(result, {
        field: "roomNumber",
        message: "Room number is required",
        code: "required",
      });

      expectRepositoryNotCalled(mockRoomRepository);
    });

    it("should return validation error for invalid room type", async () => {
      // Given
      const createRoomDTO = givenValidCreateRoomDTO({ type: "invalid_type" });

      // When
      const result = await createRoomUseCase.execute(createRoomDTO);

      // Then
      expectErrorResult(result, {
        field: "roomType",
        message: "Invalid room type",
        code: "invalid_room_type",
      });

      expectRepositoryNotCalled(mockRoomRepository);
    });

    it("should return validation error for invalid capacity", async () => {
      // Given
      const createRoomDTO = givenValidCreateRoomDTO({ capacity: 0 }); // Invalid capacity

      // When
      const result = await createRoomUseCase.execute(createRoomDTO);

      // Then
      expectErrorResult(result, {
        field: "capacity",
        message: "Capacity must be at least 1",
        code: "too_low",
      });

      expectRepositoryNotCalled(mockRoomRepository);
    });

    it("should return validation error for invalid price", async () => {
      // Given
      const createRoomDTO = givenValidCreateRoomDTO({ priceAmount: -99.99 }); // Invalid negative price

      // When
      const result = await createRoomUseCase.execute(createRoomDTO);

      // Then
      expectErrorResult(result, {
        field: "amount",
        message: "Money amount must be greater than zero",
        code: "invalid_money_amount",
      });

      expectRepositoryNotCalled(mockRoomRepository);
    });

    it("should return validation error for inconsistent capacity with room type", async () => {
      // Given
      const createRoomDTO = givenValidCreateRoomDTO({ capacity: 3 }); // Too high for single room (max 2)
      vi.mocked(mockRoomRepository.findByNumber).mockResolvedValue(undefined);

      // When
      const result = await createRoomUseCase.execute(createRoomDTO);

      // Then
      expectErrorResult(result, {
        field: "capacity",
        message: "Capacity 3 is inconsistent with room type single",
        code: "inconsistent_capacity",
      });

      expectFindByNumberCalledWith(mockRoomRepository, "101");
      expectSaveNotCalled(mockRoomRepository);
    });

    it("should return RoomRepositoryError when repository throws error", async () => {
      // Given
      const createRoomDTO = givenValidCreateRoomDTO();

      vi.mocked(mockRoomRepository.findByNumber).mockResolvedValue(undefined);
      vi.mocked(mockRoomRepository.save).mockRejectedValue(new Error("Database connection failed"));

      // When
      const result = await createRoomUseCase.execute(createRoomDTO);

      // Then
      expectErrorResult(result, {
        name: "RoomRepositoryError",
        field: "repository",
        message: "Room repository error: Database connection failed",
        code: "room_repository_error",
      });
    });

    it("should emit RoomCreatedEvent when room is created successfully", async () => {
      // Given
      const createRoomDTO = givenValidCreateRoomDTO({
        number: "101",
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
        number: "101",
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
