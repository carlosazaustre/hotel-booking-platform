import { vi } from "vitest";
import type { RoomRepository } from "../../rooms/domain/repositories/room-repository";

/**
 * Creates a mocked RoomRepository for testing
 */
export function givenMockedRoomRepository(): RoomRepository {
  return {
    save: vi.fn(),
    findById: vi.fn(),
    findByNumber: vi.fn(),
    findByType: vi.fn(),
    findAll: vi.fn(),
    deleteById: vi.fn(),
    findWithFilters: vi.fn(),
    matching: vi.fn(),
  } as unknown as RoomRepository;
}
