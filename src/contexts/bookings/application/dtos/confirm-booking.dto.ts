/**
 * Data Transfer Object for confirming a booking.
 * Used to pass data between the presentation layer and the application layer.
 */
export interface ConfirmBookingDTO {
  /** The unique identifier of the booking to confirm */
  bookingId: string;
}

/**
 * Response Data Transfer Object for booking confirmation.
 * Contains the result data after confirming a booking.
 */
export interface ConfirmBookingResponseDTO {
  /** The unique identifier of the confirmed booking */
  bookingId: string;
  /** The new status of the booking (should be 'confirmed') */
  status: string;
  /** Timestamp when the booking was confirmed */
  confirmedAt: string;
}
