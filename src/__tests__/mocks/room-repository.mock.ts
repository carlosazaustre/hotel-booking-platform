import type { RoomRepository } from "@/rooms/domain/repositories/room-repository";
import { vi } from "vitest";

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
    matching: vi.fn(),
    deleteById: vi.fn(),
  } as unknown as RoomRepository;
}
