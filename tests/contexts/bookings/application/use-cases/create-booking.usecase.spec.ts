import type { PaymentRepository } from "@/payments/domain/repositories/payment-repository";
import type { RoomRepository } from "@/rooms/domain/repositories/room-repository";
import type { ValidationError } from "@/shared/validation/validation-error";
import {
  givenAvailableRoom,
  givenOccupiedRoom,
  givenValidRoomId,
  givenValidRoomPrice,
} from "@/test/fixtures/domain/rooms";
import { givenValidUser, givenValidUserId } from "@/test/fixtures/domain/users";
import {
  givenMockedBookingPriceCalculator,
  givenPriceCalculatorReturns,
} from "@/test/mocks/booking-price-calculator.mock";
import { givenMockedBookingRepository } from "@/test/mocks/booking-repository.mock";
import { givenMockedPaymentRepository } from "@/test/mocks/payment-repository.mock";
import { givenMockedRoomRepository } from "@/test/mocks/room-repository.mock";
import { givenMockedUserRepository } from "@/test/mocks/user-repository.mock";
import {
  givenMockedAvailabilityService,
  givenAvailabilityServiceReturns,
  givenRoomIsNotAvailable,
} from "@/test/mocks/availability-service.mock";
import type { UserRepository } from "@/users/domain/repositories/user-repository";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { BookingRepository } from "@/bookings/domain/repositories/BookingRepository";
import type { BookingPriceCalculator } from "@/bookings/domain/services/booking-price-calculator.service";
import type { AvailabilityService } from "@/bookings/domain/services/availability.service";
import type { CreateBookingDTO } from "@/bookings/application/dtos/create-booking.dto";
import { CreateBookingUseCase } from "@/bookings/application/use-cases/create-booking.usecase";

describe("CreateBookingUseCase", () => {
  let bookingRepository: BookingRepository;
  let roomRepository: RoomRepository;
  let paymentRepository: PaymentRepository;
  let userRepository: UserRepository;
  let bookingPriceCalculator: BookingPriceCalculator;
  let availabilityService: AvailabilityService;
  let useCase: CreateBookingUseCase;

  beforeEach(() => {
    bookingRepository = givenMockedBookingRepository();
    roomRepository = givenMockedRoomRepository();
    paymentRepository = givenMockedPaymentRepository();
    userRepository = givenMockedUserRepository();
    bookingPriceCalculator = givenMockedBookingPriceCalculator();
    availabilityService = givenMockedAvailabilityService();
    useCase = new CreateBookingUseCase(
      bookingRepository,
      roomRepository,
      paymentRepository,
      userRepository,
      bookingPriceCalculator,
      availabilityService,
    );
  });

  describe("successful booking creation", () => {
    it("should create a booking with payment when all conditions are met", async () => {
      // Given
      const user = givenValidUser();
      const room1 = givenAvailableRoom({ priceAmount: 100 });
      const room2 = givenAvailableRoom({ priceAmount: 150 });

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
      givenAvailabilityServiceReturns(availabilityService, true); // Rooms are available

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(userRepository.findById).toHaveBeenCalledWith(user.id);
      expect(roomRepository.findById).toHaveBeenCalledTimes(2);
      expect(availabilityService.checkRoomAvailability).toHaveBeenCalledTimes(2);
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
      const room = givenAvailableRoom({ priceAmount: 200 });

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
      givenAvailabilityServiceReturns(availabilityService, true); // Room is available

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
      givenRoomIsNotAvailable(availabilityService, occupiedRoom.id); // Room is not available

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
      givenAvailabilityServiceReturns(availabilityService, true); // First room is available

      // When
      const result = await useCase.execute(dto);

      // Then
      expect((result as ValidationError).name).toBe("ApplicationRoomNotFoundError");
      expect(bookingRepository.save).not.toHaveBeenCalled();
    });
  });
});
