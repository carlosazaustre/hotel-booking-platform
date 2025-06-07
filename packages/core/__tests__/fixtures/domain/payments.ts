import type { Money } from "../../../src/_shared/value-objects/money";
import type { BookingId } from "../../../src/bookings/domain/value-objects/booking-id";
import { PaymentId } from "../../../src/payments/domain/value-objects/payment-id";
import { PaymentStatus } from "../../../src/payments/domain/value-objects/payment-status";
import { Provider } from "../../../src/payments/domain/value-objects/provider";
import type { UserId } from "../../../src/users/domain/value-objects/user-id";
import { givenValidMoney } from "../common";
import { givenValidBookingId } from "./bookings";
import { givenValidUserId } from "./users";

// Primitives test builders for Payment Domain
export function givenValidPaymentStatusString(): string {
  return "paid";
}
export function givenValidPaymentStatusUpperString(): string {
  return "PENDING";
}
export function givenInvalidPaymentStatusString(): string {
  return "invalid";
}
export function givenValidPaymentProviderString(): string {
  return "stripe";
}
export function givenValidPaymentProviderUpperString(): string {
  return "PAYPAL";
}
export function givenInvalidPaymentProviderString(): string {
  return "invalid_provider";
}

// Value Object and props builders for Payment Domain
export function givenValidPaymentId(id?: string) {
  return PaymentId.generate(id || "123e4567-e89b-12d3-a456-426614174999").getOrThrow();
}
export function givenValidPaymentStatus() {
  return PaymentStatus.create(givenValidPaymentStatusString()).getOrThrow();
}
export function givenValidProvider() {
  return Provider.create(givenValidPaymentProviderString()).getOrThrow();
}

export interface PaymentPropsOverrides {
  id?: PaymentId;
  bookingId?: BookingId;
  userId?: UserId;
  amount?: Money;
  status?: PaymentStatus;
  provider?: Provider;
  providerTransactionId?: string;
  createdAt?: Date;
  completedAt?: Date;
  failedAt?: Date;
  refundedAt?: Date;
}

export function givenValidPaymentProps(overrides: PaymentPropsOverrides = {}) {
  return {
    id: overrides.id || givenValidPaymentId(),
    bookingId: overrides.bookingId || givenValidBookingId(),
    userId: overrides.userId || givenValidUserId(),
    amount: overrides.amount || givenValidMoney(),
    provider: overrides.provider || givenValidProvider(),
    providerTransactionId: overrides.providerTransactionId || "txn_123456789",
    createdAt: overrides.createdAt || new Date(),
    completedAt: overrides.completedAt || undefined,
    failedAt: overrides.failedAt || undefined,
    refundedAt: overrides.refundedAt || undefined,
    ...overrides,
  };
}
