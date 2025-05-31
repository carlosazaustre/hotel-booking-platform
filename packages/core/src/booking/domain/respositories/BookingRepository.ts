import type { UserId } from "../../../users/domain/value-objects/user-id";
import type { Booking } from "../entities/booking";
import type { BookingId } from "../value-objects/booking-id";
import type { DateRange } from "../value-objects/date-range";

export interface BookingRepository {
  /**
   * Saves a booking, updating it if it already exists.
   * If the booking does not exist, it will be created.
   * @param booking The booking to save.
   */
  save(booking: Booking): Promise<void>;

  /**
   * Finds a booking by its ID.
   * @param id The ID of the booking to find.
   * @returns The booking if found, or undefined if not found.
   */
  findById(id: BookingId): Promise<Booking | undefined>;

  /**
   * Finds all bookings for a specific guest by their ID.
   * @param guestId The ID of the guest whose bookings to find.
   * @returns An array of bookings for the specified guest.
   */
  findByGuestId(guestId: UserId): Promise<Booking[]>;

  /**
   * Finds bookings within a specific date range.
   * @param dateRange The date range to search for bookings.
   * @returns An array of bookings that fall within the specified date range, or undefined if no bookings are found.
   */
  findByDateRange(dateRange: DateRange): Promise<Booking[] | undefined>;

  /**
   * Deletes a booking by its ID.
   * @param id The ID of the booking to delete.
   */
  deleteById(id: BookingId): Promise<void>;

  /**
   * Finds all bookings.
   * @returns An array of all bookings.
   */
  findAll(): Promise<Booking[]>;
}
