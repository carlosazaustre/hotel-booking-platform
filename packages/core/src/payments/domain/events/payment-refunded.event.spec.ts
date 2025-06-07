import { describe, expect, it } from "vitest";
import {
  expectEventProperties,
  expectTimestampWithinRange,
  testAggregateId,
  testEventName,
} from "../../../__tests__/fixtures/common";
import { givenPaymentEventTestData } from "../../../__tests__/fixtures/domain/payments/payment-event-fixtures";
import { PaymentRefundedEvent } from "./payment-refunded.event";

describe("PaymentRefundedEvent", () => {
  describe("constructor", () => {
    it("should create a payment refunded event with valid properties", () => {
      // Given
      const { paymentId, userId, amount } = givenPaymentEventTestData();
      const reason = "Customer requested refund";

      // When
      const event = new PaymentRefundedEvent(paymentId, userId, amount, reason);

      // Then
      expectEventProperties(event, { paymentId, userId, amount, reason });
    });

    it("should create event without reason when not provided", () => {
      // Given
      const { paymentId, userId, amount } = givenPaymentEventTestData();

      // When
      const event = new PaymentRefundedEvent(paymentId, userId, amount);

      // Then
      expectEventProperties(event, { paymentId, userId, amount });
      expect(event.reason).toBeUndefined();
    });

    it("should create event with current timestamp", () => {
      // Given
      const { paymentId, userId, amount } = givenPaymentEventTestData();
      const beforeCreation = Date.now();

      // When
      const event = new PaymentRefundedEvent(paymentId, userId, amount);

      // Then
      const afterCreation = Date.now();
      expectTimestampWithinRange(event, beforeCreation, afterCreation);
    });
  });

  describe("eventName", () => {
    it("should return the correct event name", () => {
      const { paymentId, userId, amount } = givenPaymentEventTestData();
      testEventName(() => new PaymentRefundedEvent(paymentId, userId, amount), "payment.refunded");
    });
  });

  describe("aggregateId", () => {
    it("should return the payment id as string", () => {
      const { paymentId, userId, amount } = givenPaymentEventTestData();
      testAggregateId(
        () => new PaymentRefundedEvent(paymentId, userId, amount),
        (event) => event.paymentId.value,
      );
    });
  });
});
