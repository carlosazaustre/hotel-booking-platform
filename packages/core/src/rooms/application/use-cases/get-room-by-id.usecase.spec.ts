import { vi } from "vitest";
import { givenInvalidUuid, givenValidUuid } from "../../../_shared/fixtures/primitives";
import { givenValidRoom, givenValidRoomId, givenOccupiedRoomStatus } from "../../../_shared/fixtures/rooms";
import { givenMockedRoomRepository } from "../../../_shared/mocks/room-repository.mock";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import type { RoomRepository } from "../../domain/repositories/room-repository";
import type { GetRoomByIdDTO } from "../dtos/get-room-by-id.dto";
import { GetRoomByIdUseCase } from "./get-room-by-id.usecase";

describe("GetRoomByIdUseCase", () => {
  let roomRepository: RoomRepository;
  let useCase: GetRoomByIdUseCase;

  beforeEach(() => {
    roomRepository = givenMockedRoomRepository();
    useCase = new GetRoomByIdUseCase(roomRepository);
  });

  describe("when getting a room by valid ID", () => {
    it("should return a room with all details including availability status", async () => {
      // Given
      const uuid = givenValidUuid();
      const roomId = givenValidRoomId(uuid);
      const room = givenValidRoom({ id: roomId });
      const dto: GetRoomByIdDTO = { roomId: uuid };

      vi.mocked(roomRepository.findById).mockResolvedValueOnce(room);

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(roomRepository.findById).toHaveBeenCalledWith(roomId);
      expect(result).toEqual({
        roomId: room.id.value,
        number: room.number.value,
        type: room.type.value,
        capacity: room.capacity.value,
        priceAmount: room.price.amount,
        priceCurrency: room.price.currency,
        status: room.status.value,
        isAvailable: room.isAvailable(),
      });
    });

    it("should return availability status as true for available rooms", async () => {
      // Given
      const uuid = givenValidUuid();
      const roomId = givenValidRoomId(uuid);
      const room = givenValidRoom({ id: roomId }); // Default status is available
      const dto: GetRoomByIdDTO = { roomId: uuid };

      vi.mocked(roomRepository.findById).mockResolvedValueOnce(room);

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).toMatchObject({
        isAvailable: true,
        status: "available",
      });
    });

    it("should return availability status as false for occupied rooms", async () => {
      // Given
      const uuid = givenValidUuid();
      const roomId = givenValidRoomId(uuid);
      const room = givenValidRoom({ 
        id: roomId, 
        status: givenOccupiedRoomStatus() 
      });
      const dto: GetRoomByIdDTO = { roomId: uuid };

      vi.mocked(roomRepository.findById).mockResolvedValueOnce(room);

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).toMatchObject({
        isAvailable: false,
        status: "occupied",
      });
    });
  });

  describe("when room does not exist", () => {
    it("should return RoomNotFoundError", async () => {
      // Given
      const uuid = givenValidUuid();
      const roomId = givenValidRoomId(uuid);
      const dto: GetRoomByIdDTO = { roomId: uuid };

      vi.mocked(roomRepository.findById).mockResolvedValueOnce(undefined);

      // When
      const error = await useCase.execute(dto);

      // Then
      expect(roomRepository.findById).toHaveBeenCalledWith(roomId);
      expect((error as ValidationError).name).toBe("RoomNotFoundError");
      expect((error as ValidationError).message).toBe(`Room with ID ${uuid} not found`);
      expect((error as ValidationError).code).toBe("room_not_found");
    });
  });

  describe("when room ID is invalid", () => {
    it("should return validation error without calling repository", async () => {
      // Given
      const invalidUuid = givenInvalidUuid();
      const dto: GetRoomByIdDTO = { roomId: invalidUuid };

      // When
      const error = await useCase.execute(dto);

      // Then
      expect(roomRepository.findById).not.toHaveBeenCalled();
      expect((error as ValidationError).name).toBe("InvalidIdError");
      expect((error as ValidationError).field).toBe("id");
    });
  });

  describe("when repository throws an error", () => {
    it("should handle repository errors gracefully", async () => {
      // Given
      const uuid = givenValidUuid();
      const roomId = givenValidRoomId(uuid);
      const dto: GetRoomByIdDTO = { roomId: uuid };
      const repositoryError = new Error("Database connection failed");

      vi.mocked(roomRepository.findById).mockRejectedValueOnce(repositoryError);

      // When
      const error = await useCase.execute(dto);

      // Then
      expect(roomRepository.findById).toHaveBeenCalledWith(roomId);
      expect((error as ValidationError).field).toBe("repository");
      expect((error as ValidationError).message).toBe("Room repository error: Database connection failed");
      expect((error as ValidationError).code).toBe("room_repository_error");
    });

    it("should handle unknown repository errors", async () => {
      // Given
      const uuid = givenValidUuid();
      const roomId = givenValidRoomId(uuid);
      const dto: GetRoomByIdDTO = { roomId: uuid };

      vi.mocked(roomRepository.findById).mockRejectedValueOnce("Unknown error");

      // When
      const error = await useCase.execute(dto);

      // Then
      expect((error as ValidationError).message).toBe("Room repository error: Unknown repository error");
    });
  });
});
