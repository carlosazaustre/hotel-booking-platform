import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  givenAvailableRoom,
  givenOccupiedRoom,
  givenValidRoomId,
  givenValidRoomPrice,
} from "../../../../__tests__/fixtures/domain/rooms";
import { givenValidUser, givenValidUserId } from "../../../../__tests__/fixtures/domain/users";
import {
  givenMockedBookingPriceCalculator,
  givenPriceCalculatorReturns,
} from "../../../../__tests__/mocks/booking-price-calculator.mock";
import { givenMockedBookingRepository } from "../../../../__tests__/mocks/booking-repository.mock";
import { givenMockedPaymentRepository } from "../../../../__tests__/mocks/payment-repository.mock";
import { givenMockedRoomRepository } from "../../../../__tests__/mocks/room-repository.mock";
import { givenMockedUserRepository } from "../../../../__tests__/mocks/user-repository.mock";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import type { PaymentRepository } from "../../../payments/domain/repositories/payment-repository";
import type { RoomRepository } from "../../../rooms/domain/repositories/room-repository";
import type { UserRepository } from "../../../users/domain/repositories/user-repository";
import type { BookingRepository } from "../../domain/repositories/BookingRepository";
import type { BookingPriceCalculator } from "../../domain/services/booking-price-calculator.service";
import type { CreateBookingDTO } from "../dtos/create-booking.dto";
import { CreateBookingUseCase } from "./create-booking.usecase";

describe("CreateBookingUseCase", () => {
  let bookingRepository: BookingRepository;
  let roomRepository: RoomRepository;
  let paymentRepository: PaymentRepository;
  let userRepository: UserRepository;
  let bookingPriceCalculator: BookingPriceCalculator;
  let useCase: CreateBookingUseCase;

  beforeEach(() => {
    bookingRepository = givenMockedBookingRepository();
    roomRepository = givenMockedRoomRepository();
    paymentRepository = givenMockedPaymentRepository();
    userRepository = givenMockedUserRepository();
    bookingPriceCalculator = givenMockedBookingPriceCalculator();
    useCase = new CreateBookingUseCase(
      bookingRepository,
      roomRepository,
      paymentRepository,
      userRepository,
      bookingPriceCalculator,
    );
  });

  describe("successful booking creation", () => {
    it("should create a booking with payment when all conditions are met", async () => {
      // Given
      const user = givenValidUser();
      const room1 = givenAvailableRoom({ price: givenValidRoomPrice(100) });
      const room2 = givenAvailableRoom({ price: givenValidRoomPrice(150) });

      const dto: CreateBookingDTO = {
        guestId: user.id.value,
        roomIds: [room1.id.value, room2.id.value],
        checkInDate: "2024-06-01",
        checkOutDate: "2024-06-05",
        paymentProvider: "stripe",
      };

      vi.mocked(userRepository.findById).mockResolvedValueOnce(user);
      vi.mocked(roomRepository.findById).mockResolvedValueOnce(room1).mockResolvedValueOnce(room2);
      givenPriceCalculatorReturns(bookingPriceCalculator, 250); // 100 + 150

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(userRepository.findById).toHaveBeenCalledWith(user.id);
      expect(roomRepository.findById).toHaveBeenCalledTimes(2);
      expect(bookingPriceCalculator.calculateTotalPrice).toHaveBeenCalledWith([room1.id, room2.id]);
      expect(bookingRepository.save).toHaveBeenCalledWith(expect.any(Object));
      expect(paymentRepository.save).toHaveBeenCalledWith(expect.any(Object));
      expect(result).toEqual({
        bookingId: expect.any(String),
        paymentId: expect.any(String),
        totalAmount: 250, // 100 + 150
        currency: "USD",
        status: "pending",
      });
    });

    it("should create a booking with single room", async () => {
      // Given
      const user = givenValidUser();
      const room = givenAvailableRoom({ price: givenValidRoomPrice(200) });

      const dto: CreateBookingDTO = {
        guestId: user.id.value,
        roomIds: [room.id.value],
        checkInDate: "2024-06-01",
        checkOutDate: "2024-06-03",
        paymentProvider: "paypal",
      };

      vi.mocked(userRepository.findById).mockResolvedValueOnce(user);
      vi.mocked(roomRepository.findById).mockResolvedValueOnce(room);
      givenPriceCalculatorReturns(bookingPriceCalculator, 200);

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).toEqual({
        bookingId: expect.any(String),
        paymentId: expect.any(String),
        totalAmount: 200,
        currency: "USD",
        status: "pending",
      });
    });
  });

  describe("validation errors", () => {
    it("should return error when no rooms provided", async () => {
      // Given
      const dto: CreateBookingDTO = {
        guestId: givenValidUserId().value,
        roomIds: [],
        checkInDate: "2024-06-01",
        checkOutDate: "2024-06-05",
        paymentProvider: "stripe",
      };

      // When
      const result = await useCase.execute(dto);

      // Then
      expect((result as ValidationError).name).toBe("ApplicationNoRoomsProvidedError");
      expect(userRepository.findById).not.toHaveBeenCalled();
      expect(roomRepository.findById).not.toHaveBeenCalled();
    });

    it("should return error when invalid date range provided", async () => {
      // Given
      const dto: CreateBookingDTO = {
        guestId: givenValidUserId().value,
        roomIds: [givenValidRoomId().value],
        checkInDate: "2024-06-05", // After checkout date
        checkOutDate: "2024-06-01",
        paymentProvider: "stripe",
      };

      // When
      const result = await useCase.execute(dto);

      // Then
      expect((result as ValidationError).name).toBe("ApplicationInvalidBookingDataError");
      expect(userRepository.findById).not.toHaveBeenCalled();
    });

    it("should return error when invalid payment provider provided", async () => {
      // Given
      const dto: CreateBookingDTO = {
        guestId: givenValidUserId().value,
        roomIds: [givenValidRoomId().value],
        checkInDate: "2024-06-01",
        checkOutDate: "2024-06-05",
        paymentProvider: "invalid" as "stripe",
      };

      // When
      const result = await useCase.execute(dto);

      // Then
      expect((result as ValidationError).name).toBe("ApplicationInvalidBookingDataError");
    });

    it("should return error when invalid user ID provided", async () => {
      // Given
      const dto: CreateBookingDTO = {
        guestId: "invalid-uuid",
        roomIds: [givenValidRoomId().value],
        checkInDate: "2024-06-01",
        checkOutDate: "2024-06-05",
        paymentProvider: "stripe",
      };

      // When
      const result = await useCase.execute(dto);

      // Then
      expect((result as ValidationError).name).toBe("ApplicationInvalidBookingDataError");
    });
  });

  describe("business rule errors", () => {
    it("should return error when user does not exist", async () => {
      // Given
      const dto: CreateBookingDTO = {
        guestId: givenValidUserId().value,
        roomIds: [givenValidRoomId().value],
        checkInDate: "2024-06-01",
        checkOutDate: "2024-06-05",
        paymentProvider: "stripe",
      };

      vi.mocked(userRepository.findById).mockResolvedValueOnce(undefined);

      // When
      const result = await useCase.execute(dto);

      // Then
      expect((result as ValidationError).name).toBe("ApplicationUserNotFoundError");
      expect(roomRepository.findById).not.toHaveBeenCalled();
    });

    it("should return error when room does not exist", async () => {
      // Given
      const user = givenValidUser();
      const dto: CreateBookingDTO = {
        guestId: user.id.value,
        roomIds: [givenValidRoomId().value],
        checkInDate: "2024-06-01",
        checkOutDate: "2024-06-05",
        paymentProvider: "stripe",
      };

      vi.mocked(userRepository.findById).mockResolvedValueOnce(user);
      vi.mocked(roomRepository.findById).mockResolvedValueOnce(undefined);

      // When
      const result = await useCase.execute(dto);

      // Then
      expect((result as ValidationError).name).toBe("ApplicationRoomNotFoundError");
      expect(bookingRepository.save).not.toHaveBeenCalled();
    });

    it("should return error when room is not available", async () => {
      // Given
      const user = givenValidUser();
      const occupiedRoom = givenOccupiedRoom();

      const dto: CreateBookingDTO = {
        guestId: user.id.value,
        roomIds: [occupiedRoom.id.value],
        checkInDate: "2024-06-01",
        checkOutDate: "2024-06-05",
        paymentProvider: "stripe",
      };

      vi.mocked(userRepository.findById).mockResolvedValueOnce(user);
      vi.mocked(roomRepository.findById).mockResolvedValueOnce(occupiedRoom);

      // When
      const result = await useCase.execute(dto);

      // Then
      expect((result as ValidationError).name).toBe("ApplicationRoomNotAvailableError");
      expect(bookingRepository.save).not.toHaveBeenCalled();
    });

    it("should return error when first room is available but second room is not found", async () => {
      // Given
      const user = givenValidUser();
      const availableRoom = givenAvailableRoom();

      const dto: CreateBookingDTO = {
        guestId: user.id.value,
        roomIds: [availableRoom.id.value, givenValidRoomId().value],
        checkInDate: "2024-06-01",
        checkOutDate: "2024-06-05",
        paymentProvider: "stripe",
      };

      vi.mocked(userRepository.findById).mockResolvedValueOnce(user);
      vi.mocked(roomRepository.findById).mockResolvedValueOnce(availableRoom).mockResolvedValueOnce(undefined);

      // When
      const result = await useCase.execute(dto);

      // Then
      expect((result as ValidationError).name).toBe("ApplicationRoomNotFoundError");
      expect(bookingRepository.save).not.toHaveBeenCalled();
    });
  });
});
