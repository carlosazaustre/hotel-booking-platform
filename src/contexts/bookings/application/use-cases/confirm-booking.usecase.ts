import type { ValidationError } from "@/shared/validation/validation-error";
import type { BookingRepository } from "../../domain/repositories/BookingRepository";
import { BookingId } from "../../domain/value-objects/booking-id";
import type { ConfirmBookingDTO, ConfirmBookingResponseDTO } from "../dtos/confirm-booking.dto";
import {
  ApplicationBookingNotFoundError,
  ApplicationInvalidBookingDataError,
} from "../errors/application-booking.error";

/**
 * Use case for confirming a booking after payment completion.
 *
 * This use case handles the booking confirmation flow:
 * 1. Validates the booking ID is valid
 * 2. Finds the booking by ID
 * 3. Calls the booking's confirm method to transition from pending to confirmed status
 * 4. Emits a BookingConfirmedEvent
 * 5. Persists the updated booking
 *
 * @example
 * ```typescript
 * const useCase = new ConfirmBookingUseCase(bookingRepository);
 *
 * const result = await useCase.execute({
 *   bookingId: "booking-123"
 * });
 * ```
 */
export class ConfirmBookingUseCase {
  constructor(private readonly bookingRepository: BookingRepository) {}

  /**
   * Executes the booking confirmation process.
   *
   * @param dto - The booking confirmation data
   * @returns Either a ValidationError or the booking confirmation response
   */
  async execute(dto: ConfirmBookingDTO): Promise<ConfirmBookingResponseDTO | ValidationError> {
    try {
      // 1. Validate input data and convert to value objects
      const validation = this.validateInput(dto);
      if (validation instanceof ApplicationInvalidBookingDataError) {
        return validation;
      }

      const { bookingId } = validation;

      // 2. Find the booking by ID
      const booking = await this.bookingRepository.findById(bookingId);
      if (!booking) {
        return new ApplicationBookingNotFoundError(dto.bookingId);
      }

      // 3. Confirm the booking (validates status transition and emits event)
      const confirmResult = booking.confirm();
      if (confirmResult.isLeft()) {
        return confirmResult.getLeft();
      }

      // 4. Persist the updated booking
      await this.bookingRepository.save(booking);

      // 5. Return success response
      return {
        bookingId: booking.id.value,
        status: booking.status.value,
        confirmedAt: new Date().toISOString(),
      };
    } catch (error) {
      // Handle unexpected errors
      if (error instanceof Error) {
        return new ApplicationInvalidBookingDataError([error as ValidationError]);
      }
      throw error;
    }
  }

  /**
   * Validates the input DTO and converts it to Value Objects.
   *
   * @param dto - Input data for booking confirmation
   * @returns An object with validated value objects or a validation error
   */
  private validateInput(dto: ConfirmBookingDTO): { bookingId: BookingId } | ApplicationInvalidBookingDataError {
    const errors: ValidationError[] = [];

    // Validate booking ID
    const bookingIdResult = BookingId.generate(dto.bookingId);
    if (bookingIdResult.isLeft()) {
      errors.push(bookingIdResult.getLeft());
    }

    if (errors.length > 0) {
      return new ApplicationInvalidBookingDataError(errors);
    }

    return {
      bookingId: bookingIdResult.getRight(),
    };
  }
}
