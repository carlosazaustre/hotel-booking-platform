import type { PaymentCompletedEvent } from "@/payments/domain/events/payment-completed.event";
import type { BookingRepository } from "../../domain/repositories/BookingRepository";
import { ConfirmBookingUseCase } from "../use-cases/confirm-booking.usecase";

/**
 * Event handler for PaymentCompletedEvent.
 * Automatically confirms bookings when their associated payment is completed.
 *
 * This handler demonstrates the integration between Payment and Booking contexts.
 * In a full implementation, this would be registered with an event dispatcher/bus.
 *
 * @example
 * ```typescript
 * const handler = new PaymentCompletedEventHandler(bookingRepository);
 *
 * // Would typically be called by an event dispatcher
 * await handler.handle(paymentCompletedEvent);
 * ```
 */
export class PaymentCompletedEventHandler {
  private readonly confirmBookingUseCase: ConfirmBookingUseCase;

  constructor(private readonly bookingRepository: BookingRepository) {
    this.confirmBookingUseCase = new ConfirmBookingUseCase(bookingRepository);
  }

  /**
   * Handles PaymentCompletedEvent by confirming the associated booking.
   *
   * @param event - The PaymentCompletedEvent containing payment details
   * @returns Promise that resolves when the booking is confirmed or an error occurs
   */
  async handle(event: PaymentCompletedEvent): Promise<void> {
    try {
      // Note: In a real implementation, we would need to get the bookingId from the payment
      // For now, this demonstrates the integration pattern
      // The payment entity or event would need to include the bookingId reference

      // TODO: Implement proper payment-to-booking mapping
      // This would typically involve:
      // 1. Getting bookingId from payment (payment.bookingId)
      // 2. Using that bookingId to confirm the booking

      // Example implementation (requires payment to have bookingId):
      // const bookingId = event.paymentId.value; // This would be event.bookingId in real scenario
      // const result = await this.confirmBookingUseCase.execute({ bookingId });
      //
      // if (result && typeof result === 'object' && 'name' in result) {
      //   // Handle error case
      //   console.error(`Failed to confirm booking: ${result.message}`);
      // }

      console.log(
        `Payment completed event received for payment ${event.paymentId.value}. Booking confirmation integration point.`,
      );
    } catch (error) {
      console.error(`Error handling PaymentCompletedEvent: ${error}`);
      // In a production system, this would be logged properly and might trigger retry mechanisms
    }
  }
}
