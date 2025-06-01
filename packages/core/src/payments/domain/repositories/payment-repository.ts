import type { BookingId } from "../../../bookings/domain/value-objects/booking-id";
import type { UserId } from "../../../users/domain/value-objects/user-id";
import type { Payment } from "../entities/payment";
import type { PaymentId } from "../value-objects/payment-id";

export interface PaymentRepository {
  /**
   * Saves a payment to the repository. Updates the payment if it already exists.
   * If the payment does not exist, it will be created.
   * @param payment The payment to save.
   */
  save(payment: Payment): Promise<void>;

  /**
   * Finds a payment by its ID.
   * @param id The ID of the payment to find.
   * @returns The payment if found, otherwise undefined.
   */
  findById(id: PaymentId): Promise<Payment | undefined>;

  /**
   * Finds a payment by its booking ID.
   * @param bookingId The booking ID associated with the payment.
   * @returns The payment if found, otherwise undefined.
   */
  findByBookingId(bookingId: BookingId): Promise<Payment | undefined>;

  /**
   * Finds payments by their user ID.
   * @param userId The user ID associated with the payments.
   * @returns An array of payments if found, otherwise an empty array.
   */
  findByUserId(userId: UserId): Promise<Payment[]>;

  /**
   * Finds all payments.
   * @returns An array of all payments.
   */
  findAll(): Promise<Payment[]>;

  /**
   * Deletes a payment by its ID.
   * @param id The ID of the payment to delete.
   * @returns True if the payment was deleted, otherwise false.
   */
  deleteById(id: PaymentId): Promise<boolean>;
}
