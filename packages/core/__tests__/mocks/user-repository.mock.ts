import { vi } from "vitest";
import type { UserRepository } from "../../src/users/domain/repositories/user-repository";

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
