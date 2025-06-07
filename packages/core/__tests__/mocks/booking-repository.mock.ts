import { vi } from "vitest";
import type { BookingRepository } from "../../src/bookings/domain/repositories/BookingRepository";

/**
 * Creates a mocked BookingRepository for testing
 */
export function givenMockedBookingRepository(): BookingRepository {
  return {
    save: vi.fn(),
    findById: vi.fn(),
    findByGuestId: vi.fn(),
    findByDateRange: vi.fn(),
    deleteById: vi.fn(),
    findAll: vi.fn(),
  } as unknown as BookingRepository;
}
