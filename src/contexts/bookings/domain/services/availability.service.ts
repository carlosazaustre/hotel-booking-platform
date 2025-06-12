import type { RoomRepository } from "@/rooms/domain/repositories/room-repository";
import type { RoomId } from "@/rooms/domain/value-objects/room-id";
import type { BookingRepository } from "../repositories/BookingRepository";
import type { DateRange } from "../value-objects/date-range";

/**
 * Interface for room availability checking services.
 *
 * Defines the contract for checking room availability and finding available rooms
 * within specific date ranges, considering existing bookings and room maintenance status.
 */
export interface AvailabilityService {
  /**
   * Checks if a specific room is available for booking in the given date range.
   *
   * @param roomId - The ID of the room to check
   * @param dateRange - The date range to check availability for
   * @returns Promise resolving to true if room is available, false otherwise
   */
  checkRoomAvailability(roomId: RoomId, dateRange: DateRange): Promise<boolean>;

  /**
   * Finds all rooms that are available for booking in the given date range.
   *
   * @param dateRange - The date range to search for available rooms
   * @returns Promise resolving to an array of available room IDs
   */
  findAvailableRooms(dateRange: DateRange): Promise<RoomId[]>;
}

/**
 * Domain service for checking room availability.
 *
 * This service handles the complex business logic for determining room availability
 * by checking existing bookings and room maintenance status. It prevents overbooking
 * by ensuring rooms are not double-booked and excludes rooms under maintenance.
 *
 * @example
 * ```typescript
 * const availabilityService = new RoomAvailabilityService(bookingRepository, roomRepository);
 *
 * const isAvailable = await availabilityService.checkRoomAvailability(
 *   roomId,
 *   DateRange.create(checkIn, checkOut).getRight()
 * );
 *
 * const availableRooms = await availabilityService.findAvailableRooms(dateRange);
 * ```
 */
export class RoomAvailabilityService implements AvailabilityService {
  constructor(
    private readonly bookingRepository: BookingRepository,
    private readonly roomRepository: RoomRepository,
  ) {}

  /**
   * Checks if a specific room is available for the given date range.
   *
   * A room is considered available if:
   * 1. The room exists
   * 2. The room is not in maintenance status
   * 3. There are no confirmed bookings that overlap with the requested date range
   *
   * @param roomId - The room ID to check
   * @param dateRange - The date range to check availability for
   * @returns Promise resolving to true if available, false otherwise
   */
  async checkRoomAvailability(roomId: RoomId, dateRange: DateRange): Promise<boolean> {
    // 1. Check if room exists
    const room = await this.roomRepository.findById(roomId);
    if (!room) {
      return false;
    }

    // 2. Check if room is in maintenance
    if (room.status.isInMaintenance()) {
      return false;
    }

    // 3. Check for overlapping bookings
    const existingBookings = await this.bookingRepository.findByDateRange(dateRange);
    if (!existingBookings) {
      return true; // No bookings found, room is available
    }

    // Check if any existing booking contains this room and overlaps with our date range
    for (const booking of existingBookings) {
      // Only consider confirmed or checked-in bookings (not cancelled or pending)
      if (booking.status.value === "cancelled") {
        continue;
      }

      // Check if this booking includes our room
      const hasRoom = booking.roomIds.some((id) => id.equals(roomId));
      if (hasRoom && this.dateRangesOverlap(dateRange, booking.dateRange)) {
        return false; // Room is booked during this period
      }
    }

    return true;
  }

  /**
   * Finds all rooms available for booking in the given date range.
   *
   * @param dateRange - The date range to search for availability
   * @returns Promise resolving to array of available room IDs
   */
  async findAvailableRooms(dateRange: DateRange): Promise<RoomId[]> {
    // Get all rooms
    const allRooms = await this.roomRepository.findAll();

    // Filter out rooms in maintenance
    const availableRooms = allRooms.filter((room) => !room.status.isInMaintenance());

    // Check availability for each room directly using allRooms data
    const existingBookings = await this.bookingRepository.findByDateRange(dateRange);
    const availableRoomIds = availableRooms.filter((room) => {
      // Check if room is in maintenance
      if (room.status.isInMaintenance()) {
        return false;
      }

      // Check for overlapping bookings
      if (existingBookings) {
        for (const booking of existingBookings) {
          if (booking.status.value === "cancelled") {
            continue;
          }

          // Check if this booking includes the room and overlaps with the date range
          const hasRoom = booking.roomIds.some((id) => id.equals(room.id));
          if (hasRoom && this.dateRangesOverlap(dateRange, booking.dateRange)) {
            return false; // Room is booked during this period
          }
        }
      }

      return true; // Room is available
    }).map((room) => room.id);

    return availableRoomIds;
  }

  /**
   * Checks if two date ranges overlap.
   *
   * Two date ranges overlap if the start of one is before the end of the other
   * and vice versa. This handles all overlap scenarios including partial overlaps,
   * complete containment, and exact matches.
   *
   * @param range1 - First date range
   * @param range2 - Second date range
   * @returns True if the ranges overlap, false otherwise
   */
  private dateRangesOverlap(range1: DateRange, range2: DateRange): boolean {
    return range1.checkIn < range2.checkOut && range2.checkIn < range1.checkOut;
  }
}
