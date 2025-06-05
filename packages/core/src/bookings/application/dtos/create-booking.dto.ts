/**
 * Data Transfer Object for booking creation.
 *
 * Contains all the required information to create a new booking in the system.
 * Used by the CreateBookingUseCase to validate and process booking requests.
 *
 * @example
 * ```typescript
 * const createBookingDTO: CreateBookingDTO = {
 *   guestId: "user-123",
 *   roomIds: ["room-456", "room-789"],
 *   checkInDate: "2024-06-01",
 *   checkOutDate: "2024-06-05",
 *   paymentProvider: "stripe"
 * };
 *
 * const result = await createBookingUseCase.execute(createBookingDTO);
 * ```
 */
export type CreateBookingDTO = {
  /** The ID of the guest making the booking */
  guestId: string;
  /** Array of room IDs to include in the booking */
  roomIds: string[];
  /** Check-in date in ISO string format */
  checkInDate: string;
  /** Check-out date in ISO string format */
  checkOutDate: string;
  /** Payment provider to use for processing payment */
  paymentProvider: "stripe" | "paypal";
};

/**
 * Response DTO for booking creation result.
 *
 * Contains the booking ID and payment ID if the booking was created successfully.
 */
export type CreateBookingResponseDTO = {
  /** The ID of the created booking */
  bookingId: string;
  /** The ID of the created payment */
  paymentId: string;
  /** Total amount of the booking */
  totalAmount: number;
  /** Currency of the total amount */
  currency: string;
  /** Status of the booking */
  status: string;
};
