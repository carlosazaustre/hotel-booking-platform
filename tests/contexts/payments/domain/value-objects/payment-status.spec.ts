import {
  givenEmptyString,
  givenInvalidPaymentStatusString,
  givenValidPaymentStatusString,
  givenValidPaymentStatusUpperString,
} from "@/test/fixtures";
import { PaymentStatus } from "@/payments/domain/value-objects/payment-status";

describe("PaymentStatus - Value Object", () => {
  it("should create a valid PaymentStatus", () => {
    // Given
    const status = givenValidPaymentStatusString();
    // When
    const paymentStatus = PaymentStatus.create(status).getOrThrow();
    // Then
    expect(paymentStatus.value).toBe(status);
  });

  it("should normalize the status to lowercase", () => {
    // Given
    const status = givenValidPaymentStatusUpperString();
    // When
    const paymentStatus = PaymentStatus.create(status).getOrThrow();
    // Then
    expect(paymentStatus.value).toBe(status.toLowerCase());
  });

  it("should return an error for empty status", () => {
    // Given
    const emptyStatus = givenEmptyString();
    // When
    const result = PaymentStatus.create(emptyStatus);
    // Then
    expect(result.isLeft()).toBe(true);
    const error = result.getLeft();
    expect(error.name).toBe("RequiredPaymentStatusError");
    expect(error.field).toBe("status");
  });

  it("should return an error for invalid status", () => {
    // Given
    const invalidStatus = givenInvalidPaymentStatusString();
    // When
    const result = PaymentStatus.create(invalidStatus);
    // Then
    expect(result.isLeft()).toBe(true);
    const error = result.getLeft();
    expect(error.name).toBe("InvalidPaymentStatusError");
    expect(error.field).toBe("status");
  });

  it("should compare equality with another PaymentStatus", () => {
    // Given
    const status1 = PaymentStatus.create(givenValidPaymentStatusString()).getOrThrow();
    const status2 = PaymentStatus.create(givenValidPaymentStatusString()).getOrThrow();
    const status3 = PaymentStatus.create(givenValidPaymentStatusUpperString()).getOrThrow();

    // When & Then
    expect(status1.equals(status2)).toBe(true);
    expect(status1.equals(status3)).toBe(false);
  });

  describe("static factory methods", () => {
    it("should create pending status", () => {
      // When
      const status = PaymentStatus.pending();

      // Then
      expect(status.value).toBe("pending");
      expect(status.isPending()).toBe(true);
    });

    it("should create paid status", () => {
      // When
      const status = PaymentStatus.paid();

      // Then
      expect(status.value).toBe("paid");
      expect(status.isPaid()).toBe(true);
    });

    it("should create failed status", () => {
      // When
      const status = PaymentStatus.failed();

      // Then
      expect(status.value).toBe("failed");
      expect(status.isFailed()).toBe(true);
    });

    it("should create refunded status", () => {
      // When
      const status = PaymentStatus.refunded();

      // Then
      expect(status.value).toBe("refunded");
      expect(status.isRefunded()).toBe(true);
    });

    it("should create cancelled status", () => {
      // When
      const status = PaymentStatus.cancelled();

      // Then
      expect(status.value).toBe("cancelled");
      expect(status.isCancelled()).toBe(true);
    });
  });

  describe("status check methods", () => {
    it("should correctly identify status types", () => {
      // Given
      const pending = PaymentStatus.pending();
      const paid = PaymentStatus.paid();
      const failed = PaymentStatus.failed();
      const refunded = PaymentStatus.refunded();
      const cancelled = PaymentStatus.cancelled();

      // Then
      expect(pending.isPending()).toBe(true);
      expect(pending.isPaid()).toBe(false);
      expect(pending.isFailed()).toBe(false);
      expect(pending.isRefunded()).toBe(false);
      expect(pending.isCancelled()).toBe(false);

      expect(paid.isPaid()).toBe(true);
      expect(paid.isPending()).toBe(false);

      expect(failed.isFailed()).toBe(true);
      expect(failed.isPending()).toBe(false);

      expect(refunded.isRefunded()).toBe(true);
      expect(refunded.isPending()).toBe(false);

      expect(cancelled.isCancelled()).toBe(true);
      expect(cancelled.isPending()).toBe(false);
    });
  });
});
