import { vi } from "vitest";
import type { PaymentRepository } from "../../src/payments/domain/repositories/payment-repository";

/**
 * Creates a mocked PaymentRepository for testing
 */
export function givenMockedPaymentRepository(): PaymentRepository {
  return {
    save: vi.fn(),
    findById: vi.fn(),
    findByBookingId: vi.fn(),
    findByUserId: vi.fn(),
    findAll: vi.fn(),
    deleteById: vi.fn(),
  } as unknown as PaymentRepository;
}
