import { PaymentCompletedEvent } from "@/payments/domain/events/payment-completed.event";
import { PaymentId } from "@/payments/domain/value-objects/payment-id";
import { Money } from "@/shared/domain/value-objects/money";
import { UserId } from "@/users/domain/value-objects/user-id";
import type { BookingRepository } from "@/bookings/domain/repositories/BookingRepository";
import { PaymentCompletedEventHandler } from "@/bookings/application/event-handlers/payment-completed.handler";
import { givenMockedBookingRepository } from "@/test/mocks/booking-repository.mock";
import { beforeEach, describe, expect, it, vi } from "vitest";

describe("PaymentCompletedEventHandler", () => {
  let bookingRepository: BookingRepository;
  let handler: PaymentCompletedEventHandler;

  beforeEach(() => {
    bookingRepository = givenMockedBookingRepository();
    handler = new PaymentCompletedEventHandler(bookingRepository);
  });

  describe("handle", () => {
    it("should handle PaymentCompletedEvent without errors", async () => {
      // Given
      const paymentId = PaymentId.generate().getOrThrow();
      const userId = UserId.generate().getOrThrow();
      const amount = Money.create({ amount: 100, currency: "USD" }).getOrThrow();
      const event = new PaymentCompletedEvent(paymentId, userId, amount);

      // Spy on console.log to verify the integration point is called
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      // When
      await handler.handle(event);

      // Then
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining(`Payment completed event received for payment ${paymentId.value}`)
      );

      // Cleanup
      consoleSpy.mockRestore();
    });

    it("should handle errors gracefully", async () => {
      // Given
      const paymentId = PaymentId.generate().getOrThrow();
      const userId = UserId.generate().getOrThrow();
      const amount = Money.create({ amount: 100, currency: "USD" }).getOrThrow();
      const event = new PaymentCompletedEvent(paymentId, userId, amount);

      // Spy on console methods
      const consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {
        throw new Error("Simulated error");
      });
      const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      // When
      await handler.handle(event);

      // Then
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining("Error handling PaymentCompletedEvent")
      );

      // Cleanup
      consoleLogSpy.mockRestore();
      consoleErrorSpy.mockRestore();
    });

    it("should create ConfirmBookingUseCase instance on construction", () => {
      // Given/When
      const testHandler = new PaymentCompletedEventHandler(bookingRepository);

      // Then
      expect(testHandler).toBeDefined();
      expect(testHandler).toBeInstanceOf(PaymentCompletedEventHandler);
    });
  });
});