import { describe, expect, it } from "vitest";
import {
  expectEventProperties,
  expectTimestampWithinRange,
  testAggregateId,
  testEventName,
} from "../../../__tests__/fixtures/common";
import { givenPaymentEventTestData } from "../../../__tests__/fixtures/domain/payments/payment-event-fixtures";
import { PaymentCreatedEvent } from "./payment-created.event";

describe("PaymentCreatedEvent", () => {
  describe("constructor", () => {
    it("should create a payment created event with valid properties", () => {
      // Given
      const { paymentId, userId, amount } = givenPaymentEventTestData();

      // When
      const event = new PaymentCreatedEvent(paymentId, userId, amount);

      // Then
      expectEventProperties(event, { paymentId, userId, amount });
    });

    it("should create event with current timestamp", () => {
      // Given
      const { paymentId, userId, amount } = givenPaymentEventTestData();
      const beforeCreation = Date.now();

      // When
      const event = new PaymentCreatedEvent(paymentId, userId, amount);

      // Then
      const afterCreation = Date.now();
      expectTimestampWithinRange(event, beforeCreation, afterCreation);
    });
  });

  describe("eventName", () => {
    it("should return the correct event name", () => {
      const { paymentId, userId, amount } = givenPaymentEventTestData();
      testEventName(() => new PaymentCreatedEvent(paymentId, userId, amount), "payment.created");
    });
  });

  describe("aggregateId", () => {
    it("should return the payment id as string", () => {
      const { paymentId, userId, amount } = givenPaymentEventTestData();
      testAggregateId(
        () => new PaymentCreatedEvent(paymentId, userId, amount),
        (event) => event.paymentId.value,
      );
    });
  });
});
