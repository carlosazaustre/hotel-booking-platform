import { beforeEach, describe, expect, it, vi } from "vitest";
import { givenValidRoom } from "../../../_shared/fixtures/rooms";
import { Money, MoneyCurrencyValue } from "../../../_shared/value-objects/money";
import type { Room } from "../../domain/entities/room";
import { RoomCreatedEvent } from "../../domain/events/room-created.event";
import type { RoomRepository } from "../../domain/repositories/room-repository";
import { RoomNumber } from "../../domain/value-objects/room-number";
import {
  RoomNumberAlreadyExistsError,
  RoomRepositoryError,
  UnauthorizedRoomCreationError,
} from "../errors/application-room.error";
import { CreateRoomUseCase } from "./create-room.usecase";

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
      const createRoomDTO = {
        number: "101",
        type: "single",
        priceAmount: 99.99,
        priceCurrency: "USD",
        capacity: 2,
        userRole: "admin",
      };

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

      expect(mockRoomRepository.findByNumber).toHaveBeenCalledWith(expect.objectContaining({ value: "101" }));
      expect(mockRoomRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          number: expect.objectContaining({ value: "101" }),
          type: expect.objectContaining({ value: "single" }),
          capacity: expect.objectContaining({ value: 2 }),
        }),
      );
    });

    it("should return UnauthorizedRoomCreationError when user is not admin", async () => {
      // Given
      const createRoomDTO = {
        number: "101",
        type: "single",
        priceAmount: 99.99,
        priceCurrency: "USD",
        capacity: 2,
        userRole: "guest",
      };

      // When
      const result = await createRoomUseCase.execute(createRoomDTO);

      // Then
      expect(result).toMatchObject({
        name: "UnauthorizedRoomCreationError",
        field: "userRole",
        message: "Only administrators can create rooms",
        code: "unauthorized_room_creation",
      });

      expect(mockRoomRepository.findByNumber).not.toHaveBeenCalled();
      expect(mockRoomRepository.save).not.toHaveBeenCalled();
    });

    it("should return RoomNumberAlreadyExistsError when room number already exists", async () => {
      // Given
      const createRoomDTO = {
        number: "101",
        type: "single",
        priceAmount: 99.99,
        priceCurrency: "USD",
        capacity: 2,
        userRole: "admin",
      };

      const existingRoom = givenValidRoom();
      vi.mocked(mockRoomRepository.findByNumber).mockResolvedValue(existingRoom);

      // When
      const result = await createRoomUseCase.execute(createRoomDTO);

      // Then
      expect(result).toMatchObject({
        name: "RoomNumberAlreadyExistsError",
        field: "number",
        message: "Room number 101 already exists",
        code: "room_number_already_exists",
      });

      expect(mockRoomRepository.findByNumber).toHaveBeenCalledWith(expect.objectContaining({ value: "101" }));
      expect(mockRoomRepository.save).not.toHaveBeenCalled();
    });

    it("should return validation error for invalid room number", async () => {
      // Given
      const createRoomDTO = {
        number: "", // Invalid empty room number
        type: "single",
        priceAmount: 99.99,
        priceCurrency: "USD",
        capacity: 2,
        userRole: "admin",
      };

      // When
      const result = await createRoomUseCase.execute(createRoomDTO);

      // Then
      expect(result).toMatchObject({
        field: "roomNumber",
        message: "Room number is required",
        code: "required",
      });

      expect(mockRoomRepository.findByNumber).not.toHaveBeenCalled();
      expect(mockRoomRepository.save).not.toHaveBeenCalled();
    });

    it("should return validation error for invalid room type", async () => {
      // Given
      const createRoomDTO = {
        number: "101",
        type: "invalid_type",
        priceAmount: 99.99,
        priceCurrency: "USD",
        capacity: 2,
        userRole: "admin",
      };

      // When
      const result = await createRoomUseCase.execute(createRoomDTO);

      // Then
      expect(result).toMatchObject({
        field: "roomType",
        message: "Invalid room type",
        code: "invalid_room_type",
      });

      expect(mockRoomRepository.findByNumber).not.toHaveBeenCalled();
      expect(mockRoomRepository.save).not.toHaveBeenCalled();
    });

    it("should return validation error for invalid capacity", async () => {
      // Given
      const createRoomDTO = {
        number: "101",
        type: "single",
        priceAmount: 99.99,
        priceCurrency: "USD",
        capacity: 0, // Invalid capacity
        userRole: "admin",
      };

      // When
      const result = await createRoomUseCase.execute(createRoomDTO);

      // Then
      expect(result).toMatchObject({
        field: "capacity",
        message: "Capacity must be at least 1",
        code: "too_low",
      });

      expect(mockRoomRepository.findByNumber).not.toHaveBeenCalled();
      expect(mockRoomRepository.save).not.toHaveBeenCalled();
    });

    it("should return validation error for invalid price", async () => {
      // Given
      const createRoomDTO = {
        number: "101",
        type: "single",
        priceAmount: -99.99, // Invalid negative price
        priceCurrency: "USD",
        capacity: 2,
        userRole: "admin",
      };

      // When
      const result = await createRoomUseCase.execute(createRoomDTO);

      // Then
      expect(result).toMatchObject({
        field: "amount",
        message: "Money amount must be greater than zero",
        code: "invalid_money_amount",
      });

      expect(mockRoomRepository.findByNumber).not.toHaveBeenCalled();
      expect(mockRoomRepository.save).not.toHaveBeenCalled();
    });

    it("should return validation error for inconsistent capacity with room type", async () => {
      // Given
      const createRoomDTO = {
        number: "101",
        type: "single",
        priceAmount: 99.99,
        priceCurrency: "USD",
        capacity: 3, // Too high for single room (max 2)
        userRole: "admin",
      };

      vi.mocked(mockRoomRepository.findByNumber).mockResolvedValue(undefined);

      // When
      const result = await createRoomUseCase.execute(createRoomDTO);

      // Then
      expect(result).toMatchObject({
        field: "capacity",
        message: "Capacity 3 is inconsistent with room type single",
        code: "inconsistent_capacity",
      });

      expect(mockRoomRepository.findByNumber).toHaveBeenCalledWith(expect.objectContaining({ value: "101" }));
      expect(mockRoomRepository.save).not.toHaveBeenCalled();
    });

    it("should return RoomRepositoryError when repository throws error", async () => {
      // Given
      const createRoomDTO = {
        number: "101",
        type: "single",
        priceAmount: 99.99,
        priceCurrency: "USD",
        capacity: 2,
        userRole: "admin",
      };

      vi.mocked(mockRoomRepository.findByNumber).mockResolvedValue(undefined);
      vi.mocked(mockRoomRepository.save).mockRejectedValue(new Error("Database connection failed"));

      // When
      const result = await createRoomUseCase.execute(createRoomDTO);

      // Then
      expect(result).toMatchObject({
        name: "RoomRepositoryError",
        field: "repository",
        message: "Room repository error: Database connection failed",
        code: "room_repository_error",
      });
    });

    it("should emit RoomCreatedEvent when room is created successfully", async () => {
      // Given
      const createRoomDTO = {
        number: "101",
        type: "double",
        priceAmount: 199.99,
        priceCurrency: "USD",
        capacity: 3,
        userRole: "admin",
      };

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
      const events = savedRoom!.pullDomainEvents();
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
