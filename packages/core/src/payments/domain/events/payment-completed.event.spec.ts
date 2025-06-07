import { describe, expect, it } from "vitest";
import { givenValidMoney } from "../../../__tests__/fixtures/common";
import { givenValidUserId } from "../../../__tests__/fixtures/domain/users";
import { PaymentId } from "../value-objects/payment-id";
import { PaymentCompletedEvent } from "./payment-completed.event";

describe("PaymentCompletedEvent", () => {
  describe("constructor", () => {
    it("should create a payment completed event with valid properties", () => {
      // Given
      const paymentId = PaymentId.generate().getOrThrow();
      const userId = givenValidUserId();
      const amount = givenValidMoney();
      const reason = "Payment processed successfully";

      // When
      const event = new PaymentCompletedEvent(paymentId, userId, amount, reason);

      // Then
      expect(event.paymentId).toBe(paymentId);
      expect(event.userId).toBe(userId);
      expect(event.amount).toBe(amount);
      expect(event.reason).toBe(reason);
      expect(event.occurredOn).toBeInstanceOf(Date);
      expect(event.occurredOn.getTime()).toBeLessThanOrEqual(Date.now());
    });

    it("should create event without reason when not provided", () => {
      // Given
      const paymentId = PaymentId.generate().getOrThrow();
      const userId = givenValidUserId();
      const amount = givenValidMoney();

      // When
      const event = new PaymentCompletedEvent(paymentId, userId, amount);

      // Then
      expect(event.paymentId).toBe(paymentId);
      expect(event.userId).toBe(userId);
      expect(event.amount).toBe(amount);
      expect(event.reason).toBeUndefined();
      expect(event.occurredOn).toBeInstanceOf(Date);
    });

    it("should create event with current timestamp", () => {
      // Given
      const paymentId = PaymentId.generate().getOrThrow();
      const userId = givenValidUserId();
      const amount = givenValidMoney();
      const beforeCreation = Date.now();

      // When
      const event = new PaymentCompletedEvent(paymentId, userId, amount);

      // Then
      const afterCreation = Date.now();
      expect(event.occurredOn.getTime()).toBeGreaterThanOrEqual(beforeCreation);
      expect(event.occurredOn.getTime()).toBeLessThanOrEqual(afterCreation);
    });
  });

  describe("eventName", () => {
    it("should return the correct event name", () => {
      // Given
      const paymentId = PaymentId.generate().getOrThrow();
      const userId = givenValidUserId();
      const amount = givenValidMoney();
      const event = new PaymentCompletedEvent(paymentId, userId, amount);

      // When
      const eventName = event.eventName();

      // Then
      expect(eventName).toBe("payment.completed");
    });
  });

  describe("aggregateId", () => {
    it("should return the payment id as string", () => {
      // Given
      const paymentId = PaymentId.generate().getOrThrow();
      const userId = givenValidUserId();
      const amount = givenValidMoney();
      const event = new PaymentCompletedEvent(paymentId, userId, amount);

      // When
      const aggregateId = event.aggregateId();

      // Then
      expect(aggregateId).toBe(paymentId.value);
      expect(typeof aggregateId).toBe("string");
    });
  });
});
