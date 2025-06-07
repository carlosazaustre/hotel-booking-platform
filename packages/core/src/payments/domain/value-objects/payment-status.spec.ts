import {
  givenEmptyString,
  givenInvalidPaymentStatusString,
  givenValidPaymentStatusString,
  givenValidPaymentStatusUpperString,
} from "../../../../__tests__/fixtures";
import { PaymentStatus } from "./payment-status";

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
});
