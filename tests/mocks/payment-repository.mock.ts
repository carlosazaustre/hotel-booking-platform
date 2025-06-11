import type { PaymentRepository } from "@/payments/domain/repositories/payment-repository";
import { vi } from "vitest";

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
