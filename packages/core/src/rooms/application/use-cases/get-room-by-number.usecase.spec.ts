import { vi } from "vitest";
import { givenInvalidRoomNumberString, givenValidRoomNumberString } from "../../../../__tests__/fixtures/common";
import { givenOccupiedRoomStatus, givenValidRoom, givenValidRoomNumber } from "../../../../__tests__/fixtures/domain/rooms";
import { givenMockedRoomRepository } from "../../../../__tests__/mocks/room-repository.mock";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import type { RoomRepository } from "../../domain/repositories/room-repository";
import { GetRoomByNumberUseCase } from "./get-room-by-number.usecase";

describe("GetRoomByNumberUseCase", () => {
  let roomRepository: RoomRepository;
  let useCase: GetRoomByNumberUseCase;

  beforeEach(() => {
    roomRepository = givenMockedRoomRepository();
    useCase = new GetRoomByNumberUseCase(roomRepository);
  });

  describe("when getting a room by valid number", () => {
    it("should return a room with all details including availability status", async () => {
      // Given
      const roomNumberString = givenValidRoomNumberString();
      const roomNumber = givenValidRoomNumber(roomNumberString);
      const room = givenValidRoom({ number: roomNumber });
      const dto = { roomNumber: roomNumberString };

      vi.mocked(roomRepository.findByNumber).mockResolvedValueOnce(room);

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(roomRepository.findByNumber).toHaveBeenCalledWith(roomNumber);
      expect(result).toEqual({
        roomId: room.id.value,
        roomNumber: room.number.value,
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
      const roomNumberString = givenValidRoomNumberString();
      const roomNumber = givenValidRoomNumber(roomNumberString);
      const room = givenValidRoom({ number: roomNumber }); // Default status is available
      const dto = { roomNumber: roomNumberString };

      vi.mocked(roomRepository.findByNumber).mockResolvedValueOnce(room);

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
      const roomNumberString = givenValidRoomNumberString();
      const roomNumber = givenValidRoomNumber(roomNumberString);
      const room = givenValidRoom({
        number: roomNumber,
        status: givenOccupiedRoomStatus(),
      });
      const dto = { roomNumber: roomNumberString };

      vi.mocked(roomRepository.findByNumber).mockResolvedValueOnce(room);

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).toMatchObject({
        isAvailable: false,
        status: "occupied",
      });
    });

    it("should normalize room number before searching", async () => {
      // Given
      const roomNumberString = "  101a  "; // lowercase with spaces
      const normalizedRoomNumber = givenValidRoomNumber("101A"); // normalized version
      const room = givenValidRoom({ number: normalizedRoomNumber });
      const dto = { roomNumber: roomNumberString };

      vi.mocked(roomRepository.findByNumber).mockResolvedValueOnce(room);

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(roomRepository.findByNumber).toHaveBeenCalledWith(normalizedRoomNumber);
      expect(result).toMatchObject({
        roomNumber: "101A", // Should return normalized number
      });
    });
  });

  describe("when room does not exist", () => {
    it("should return RoomNotFoundByRoomNumberError", async () => {
      // Given
      const roomNumberString = givenValidRoomNumberString();
      const roomNumber = givenValidRoomNumber(roomNumberString);
      const dto = { roomNumber: roomNumberString };

      vi.mocked(roomRepository.findByNumber).mockResolvedValueOnce(undefined);

      // When
      const error = await useCase.execute(dto);

      // Then
      expect(roomRepository.findByNumber).toHaveBeenCalledWith(roomNumber);
      expect((error as ValidationError).name).toBe("RoomNotFoundByRoomNumberError");
      expect((error as ValidationError).message).toBe(`Room with number ${roomNumberString} not found`);
      expect((error as ValidationError).code).toBe("room_not_found_by_number");
    });
  });

  describe("when room number is invalid", () => {
    it("should return validation error without calling repository", async () => {
      // Given
      const invalidRoomNumber = givenInvalidRoomNumberString();
      const dto = { roomNumber: invalidRoomNumber };

      // When
      const error = await useCase.execute(dto);

      // Then
      expect(roomRepository.findByNumber).not.toHaveBeenCalled();
      expect((error as ValidationError).name).toBe("InvalidRoomNumberFormatError");
      expect((error as ValidationError).field).toBe("roomNumber");
    });

    it("should return error for empty room number", async () => {
      // Given
      const emptyRoomNumber = "";
      const dto = { roomNumber: emptyRoomNumber };

      // When
      const error = await useCase.execute(dto);

      // Then
      expect(roomRepository.findByNumber).not.toHaveBeenCalled();
      expect((error as ValidationError).name).toBe("RoomNumberRequiredError");
      expect((error as ValidationError).field).toBe("roomNumber");
    });
  });

  describe("when repository throws an error", () => {
    it("should handle repository errors gracefully", async () => {
      // Given
      const roomNumberString = givenValidRoomNumberString();
      const roomNumber = givenValidRoomNumber(roomNumberString);
      const dto = { roomNumber: roomNumberString };
      const repositoryError = new Error("Database connection failed");

      vi.mocked(roomRepository.findByNumber).mockRejectedValueOnce(repositoryError);

      // When
      const error = await useCase.execute(dto);

      // Then
      expect(roomRepository.findByNumber).toHaveBeenCalledWith(roomNumber);
      expect((error as ValidationError).field).toBe("repository");
      expect((error as ValidationError).message).toBe("Room repository error: Database connection failed");
      expect((error as ValidationError).code).toBe("room_repository_error");
    });

    it("should handle unknown repository errors", async () => {
      // Given
      const roomNumberString = givenValidRoomNumberString();
      const dto = { roomNumber: roomNumberString };

      vi.mocked(roomRepository.findByNumber).mockRejectedValueOnce("Unknown error");

      // When
      const error = await useCase.execute(dto);

      // Then
      expect((error as ValidationError).message).toBe("Room repository error: Unknown repository error");
    });
  });
});
