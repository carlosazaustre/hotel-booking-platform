import type { BookingRepository } from "@/bookings/domain/repositories/BookingRepository";
import { ConfirmBookingUseCase } from "@/bookings/application/use-cases/confirm-booking.usecase";
import type { ConfirmBookingDTO } from "@/bookings/application/dtos/confirm-booking.dto";
import { givenValidBooking, givenValidBookingId } from "@/test/fixtures/domain/bookings";
import { givenMockedBookingRepository } from "@/test/mocks/booking-repository.mock";
import { beforeEach, describe, expect, it, vi } from "vitest";

describe("ConfirmBookingUseCase", () => {
  let bookingRepository: BookingRepository;
  let useCase: ConfirmBookingUseCase;

  beforeEach(() => {
    bookingRepository = givenMockedBookingRepository();
    useCase = new ConfirmBookingUseCase(bookingRepository);
  });

  describe("execute", () => {
    it("should confirm a pending booking successfully", async () => {
      // Given
      const pendingBooking = givenValidBooking({ status: "pending" });
      const dto: ConfirmBookingDTO = { bookingId: pendingBooking.id.value };
      
      vi.mocked(bookingRepository.findById).mockResolvedValue(pendingBooking);
      vi.mocked(bookingRepository.save).mockResolvedValue();

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).not.toHaveProperty("name");
      if (!(typeof result === "object" && result !== null && "name" in result)) {
        expect(result.bookingId).toBe(pendingBooking.id.value);
        expect(result.status).toBe("confirmed");
        expect(result.confirmedAt).toBeDefined();
      }
      expect(bookingRepository.findById).toHaveBeenCalledWith(pendingBooking.id);
      expect(bookingRepository.save).toHaveBeenCalledWith(pendingBooking);
    });

    it("should return error when booking is not found", async () => {
      // Given
      const bookingId = givenValidBookingId();
      const dto: ConfirmBookingDTO = { bookingId: bookingId.value };
      
      vi.mocked(bookingRepository.findById).mockResolvedValue(undefined);

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).toHaveProperty("name", "ApplicationBookingNotFoundError");
      expect(result).toHaveProperty("message");
      if (typeof result === "object" && result !== null && "message" in result) {
        expect(result.message).toContain(bookingId.value);
      }
      expect(bookingRepository.findById).toHaveBeenCalledWith(bookingId);
      expect(bookingRepository.save).not.toHaveBeenCalled();
    });

    it("should return error when booking is not in pending status", async () => {
      // Given
      const confirmedBooking = givenValidBooking({ status: "confirmed" });
      const dto: ConfirmBookingDTO = { bookingId: confirmedBooking.id.value };
      
      vi.mocked(bookingRepository.findById).mockResolvedValue(confirmedBooking);

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).toHaveProperty("name", "InvalidBookingStatusTransitionError");
      expect(result).toHaveProperty("message");
      if (typeof result === "object" && result !== null && "message" in result) {
        expect(result.message).toContain("confirmed to confirmed");
      }
      expect(bookingRepository.findById).toHaveBeenCalledWith(confirmedBooking.id);
      expect(bookingRepository.save).not.toHaveBeenCalled();
    });

    it("should return error when booking is cancelled", async () => {
      // Given
      const cancelledBooking = givenValidBooking({ status: "cancelled" });
      const dto: ConfirmBookingDTO = { bookingId: cancelledBooking.id.value };
      
      vi.mocked(bookingRepository.findById).mockResolvedValue(cancelledBooking);

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).toHaveProperty("name", "InvalidBookingStatusTransitionError");
      expect(result).toHaveProperty("message");
      if (typeof result === "object" && result !== null && "message" in result) {
        expect(result.message).toContain("cancelled to confirmed");
      }
      expect(bookingRepository.findById).toHaveBeenCalledWith(cancelledBooking.id);
      expect(bookingRepository.save).not.toHaveBeenCalled();
    });

    it("should return error when booking ID is invalid", async () => {
      // Given
      const dto: ConfirmBookingDTO = { bookingId: "invalid-booking-id" };

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).toHaveProperty("name", "ApplicationInvalidBookingDataError");
      expect(result).toHaveProperty("message");
      if (typeof result === "object" && result !== null && "message" in result) {
        expect(result.message).toContain("Invalid booking data");
      }
      expect(bookingRepository.findById).not.toHaveBeenCalled();
      expect(bookingRepository.save).not.toHaveBeenCalled();
    });

    it("should emit BookingConfirmedEvent when confirming a booking", async () => {
      // Given
      const pendingBooking = givenValidBooking({ status: "pending" });
      const dto: ConfirmBookingDTO = { bookingId: pendingBooking.id.value };
      
      vi.mocked(bookingRepository.findById).mockResolvedValue(pendingBooking);
      vi.mocked(bookingRepository.save).mockResolvedValue();

      // When
      await useCase.execute(dto);

      // Then
      const events = pendingBooking.pullDomainEvents();
      const confirmEvent = events.find(event => event.eventName() === "booking.confirmed");
      expect(confirmEvent).toBeDefined();
      expect(confirmEvent?.aggregateId()).toBe(pendingBooking.id.value);
    });
  });
});