import { vi } from "vitest";
import { givenInvalidRoomNumberString, givenValidRoomNumberString } from "../../../_shared/fixtures/primitives";
import { givenOccupiedRoomStatus, givenValidRoom, givenValidRoomNumber } from "../../../_shared/fixtures/rooms";
import { givenMockedRoomRepository } from "../../../_shared/mocks/room-repository.mock";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import type { RoomRepository } from "../../domain/repositories/room-repository";
import type { GetRoomByNumberDTO } from "../dtos/get-room-by-number.dto";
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
      const dto: GetRoomByNumberDTO = { number: roomNumberString };

      vi.mocked(roomRepository.findByNumber).mockResolvedValueOnce(room);

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(roomRepository.findByNumber).toHaveBeenCalledWith(roomNumber);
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
      const roomNumberString = givenValidRoomNumberString();
      const roomNumber = givenValidRoomNumber(roomNumberString);
      const room = givenValidRoom({ number: roomNumber }); // Default status is available
      const dto: GetRoomByNumberDTO = { number: roomNumberString };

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
      const dto: GetRoomByNumberDTO = { number: roomNumberString };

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
      const dto: GetRoomByNumberDTO = { number: roomNumberString };

      vi.mocked(roomRepository.findByNumber).mockResolvedValueOnce(room);

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(roomRepository.findByNumber).toHaveBeenCalledWith(normalizedRoomNumber);
      expect(result).toMatchObject({
        number: "101A", // Should return normalized number
      });
    });
  });

  describe("when room does not exist", () => {
    it("should return RoomNotFoundByNumberError", async () => {
      // Given
      const roomNumberString = givenValidRoomNumberString();
      const roomNumber = givenValidRoomNumber(roomNumberString);
      const dto: GetRoomByNumberDTO = { number: roomNumberString };

      vi.mocked(roomRepository.findByNumber).mockResolvedValueOnce(undefined);

      // When
      const error = await useCase.execute(dto);

      // Then
      expect(roomRepository.findByNumber).toHaveBeenCalledWith(roomNumber);
      expect((error as ValidationError).name).toBe("RoomNotFoundByNumberError");
      expect((error as ValidationError).message).toBe(`Room with number ${roomNumberString} not found`);
      expect((error as ValidationError).code).toBe("room_not_found_by_number");
    });
  });

  describe("when room number is invalid", () => {
    it("should return validation error without calling repository", async () => {
      // Given
      const invalidRoomNumber = givenInvalidRoomNumberString();
      const dto: GetRoomByNumberDTO = { number: invalidRoomNumber };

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
      const dto: GetRoomByNumberDTO = { number: emptyRoomNumber };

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
      const dto: GetRoomByNumberDTO = { number: roomNumberString };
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
      const roomNumber = givenValidRoomNumber(roomNumberString);
      const dto: GetRoomByNumberDTO = { number: roomNumberString };

      vi.mocked(roomRepository.findByNumber).mockRejectedValueOnce("Unknown error");

      // When
      const error = await useCase.execute(dto);

      // Then
      expect((error as ValidationError).message).toBe("Room repository error: Unknown repository error");
    });
  });
});
