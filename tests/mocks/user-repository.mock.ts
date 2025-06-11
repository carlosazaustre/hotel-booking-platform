import type { UserRepository } from "@/users/domain/repositories/user-repository";
import { vi } from "vitest";

/**
 * Creates a mocked UserRepository for testing
 */
export function givenMockedUserRepository(): UserRepository {
  return {
    save: vi.fn(),
    findById: vi.fn(),
    findByEmail: vi.fn(),
    findAll: vi.fn(),
    deleteById: vi.fn(),
  } as unknown as UserRepository;
}
