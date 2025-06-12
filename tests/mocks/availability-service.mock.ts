import type { RoomId } from "@/rooms/domain/value-objects/room-id";
import type { AvailabilityService } from "@/bookings/domain/services/availability.service";
import type { DateRange } from "@/bookings/domain/value-objects/date-range";
import { vi } from "vitest";

/**
 * Creates a mocked AvailabilityService for testing purposes.
 *
 * @returns Mocked AvailabilityService with default implementations
 */
export function givenMockedAvailabilityService(): AvailabilityService {
  return {
    checkRoomAvailability: vi.fn(),
    findAvailableRooms: vi.fn(),
  };
}

/**
 * Configures the availability service mock to return specific availability status.
 *
 * @param availabilityService - The mocked availability service
 * @param isAvailable - Whether rooms should be considered available
 */
export function givenAvailabilityServiceReturns(
  availabilityService: AvailabilityService,
  isAvailable: boolean,
): void {
  vi.mocked(availabilityService.checkRoomAvailability).mockResolvedValue(isAvailable);
}

/**
 * Configures the availability service mock to return specific available rooms.
 *
 * @param availabilityService - The mocked availability service
 * @param availableRoomIds - Array of room IDs that are available
 */
export function givenAvailableRoomsReturns(
  availabilityService: AvailabilityService,
  availableRoomIds: RoomId[],
): void {
  vi.mocked(availabilityService.findAvailableRooms).mockResolvedValue(availableRoomIds);
}

/**
 * Configures the availability service mock to reject specific rooms.
 *
 * @param availabilityService - The mocked availability service
 * @param roomId - The room ID to reject
 */
export function givenRoomIsNotAvailable(
  availabilityService: AvailabilityService,
  roomId: RoomId,
): void {
  vi.mocked(availabilityService.checkRoomAvailability).mockImplementation(
    async (id: RoomId, dateRange: DateRange) => {
      return !id.equals(roomId);
    },
  );
}