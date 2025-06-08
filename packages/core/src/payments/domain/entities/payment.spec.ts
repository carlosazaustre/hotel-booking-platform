import { givenValidPaymentId, givenValidPaymentProps } from "@/test/fixtures";
import { PaymentCreatedEvent } from "../events/payment-created.event";
import { Payment } from "./payment";

describe("Payment Entity", () => {
  it("should create a valid Payment entity", () => {
    // Given
    const props = givenValidPaymentProps();
    // When
    const payment = Payment.create(props).getOrThrow();
    // Then
    expect(payment.id.equals(props.id)).toBe(true);
    expect(payment.bookingId.equals(props.bookingId)).toBe(true);
    expect(payment.userId.equals(props.userId)).toBe(true);
    expect(payment.amount.equals(props.amount)).toBe(true);
    expect(payment.status.value).toBe("pending");
    expect(payment.provider.equals(props.provider)).toBe(true);
    expect(payment.providerTransactionId).toBe(props.providerTransactionId);
  });

  it("should change status to completed and emit PaymentCompletedEvent", () => {
    // Given
    const props = givenValidPaymentProps();
    const payment = Payment.create(props).getOrThrow();
    //When
    payment.markCompleted();
    const events = payment.pullDomainEvents();
    // Then
    expect(payment.status.value).toBe("paid");
    expect(payment.completedAt).toBeInstanceOf(Date);
    expect(events.length).toBe(2);
    expect(events[0].eventName()).toBe("payment.created");
    expect(events[1].eventName()).toBe("payment.completed");
  });

  it("should change status to failed and emit PaymentFailedEvent", () => {
    // Given
    const props = givenValidPaymentProps();
    const payment = Payment.create(props).getOrThrow();
    // When
    payment.markFailed("Payment processing error");
    const events = payment.pullDomainEvents();
    // Then
    expect(payment.status.value).toBe("failed");
    expect(payment.failedAt).toBeInstanceOf(Date);
    expect(events.length).toBe(2);
    expect(events[0].eventName()).toBe("payment.created");
    expect(events[1].eventName()).toBe("payment.failed");
  });

  it("should change status to refunded and emit PaymentRefundedEvent", () => {
    // Given
    const props = givenValidPaymentProps();
    const payment = Payment.create(props).getOrThrow();
    // When
    payment.markCompleted(); // First mark as completed to allow refund
    payment.refund("Customer requested refund");
    const events = payment.pullDomainEvents();
    // Then
    expect(payment.status.value).toBe("refunded");
    expect(payment.refundedAt).toBeInstanceOf(Date);
    expect(events.length).toBe(3);
    expect(events[0].eventName()).toBe("payment.created");
    expect(events[1].eventName()).toBe("payment.completed");
    expect(events[2].eventName()).toBe("payment.refunded");
  });

  it("should throw an error when marking as completed if not pending", () => {
    // Given
    const props = givenValidPaymentProps();
    const payment = Payment.create(props).getOrThrow();
    payment.markFailed("Initial failure");

    // When & Then
    expect(() => payment.markCompleted()).toThrow("Cannot mark payment as completed if it is not pending.");
  });

  it("should compare equality with another Payment entity", () => {
    // Given
    const props1 = givenValidPaymentProps();
    const props2 = givenValidPaymentProps();
    const payment1 = Payment.create(props1).getOrThrow();
    const payment2 = Payment.create(props2).getOrThrow();

    // When & Then
    expect(payment1.equals(payment2)).toBe(true);
  });

  it("should compare the inequality with another Payment entity", () => {
    // Given
    const props1 = givenValidPaymentProps();
    const props2 = givenValidPaymentProps({
      ...props1,
      id: givenValidPaymentId("123e4567-e89b-12d3-a456-426614174991"),
    });
    const payment1 = Payment.create(props1).getOrThrow();
    const payment2 = Payment.create(props2).getOrThrow();

    // When & Then
    expect(payment1.equals(payment2)).toBe(false);
  });

  describe("createFromPrimitives", () => {
    it("should create a payment from primitive data", () => {
      // Given
      const primitiveProps = {
        bookingId: "550e8400-e29b-41d4-a716-446655440000",
        userId: "550e8400-e29b-41d4-a716-446655440001",
        provider: "stripe",
        amountValue: 199.99,
        amountCurrency: "USD",
        createdAt: new Date(),
      };
      
      // When
      const paymentResult = Payment.createFromPrimitives(primitiveProps);
      
      // Then
      expect(paymentResult.isRight()).toBe(true);
      const payment = paymentResult.getRight();
      expect(payment.bookingId.value).toBe("550e8400-e29b-41d4-a716-446655440000");
      expect(payment.userId.value).toBe("550e8400-e29b-41d4-a716-446655440001");
      expect(payment.provider.value).toBe("stripe");
      expect(payment.amount.amount).toBe(199.99);
      expect(payment.amount.currency).toBe("USD");
      expect(payment.status.value).toBe("pending");
    });

    it("should return validation error for invalid booking ID", () => {
      // Given
      const primitiveProps = {
        bookingId: "invalid-id",
        userId: "550e8400-e29b-41d4-a716-446655440001",
        provider: "stripe",
        amountValue: 199.99,
        amountCurrency: "USD",
        createdAt: new Date(),
      };
      
      // When
      const paymentResult = Payment.createFromPrimitives(primitiveProps);
      
      // Then
      expect(paymentResult.isLeft()).toBe(true);
    });

    it("should return validation error for invalid amount", () => {
      // Given
      const primitiveProps = {
        bookingId: "550e8400-e29b-41d4-a716-446655440000",
        userId: "550e8400-e29b-41d4-a716-446655440001",
        provider: "stripe",
        amountValue: -199.99, // Invalid negative amount
        amountCurrency: "USD",
        createdAt: new Date(),
      };
      
      // When
      const paymentResult = Payment.createFromPrimitives(primitiveProps);
      
      // Then
      expect(paymentResult.isLeft()).toBe(true);
    });

    it("should emit PaymentCreatedEvent when created from primitives", () => {
      // Given
      const primitiveProps = {
        bookingId: "550e8400-e29b-41d4-a716-446655440000",
        userId: "550e8400-e29b-41d4-a716-446655440001",
        provider: "stripe",
        amountValue: 199.99,
        amountCurrency: "USD",
        createdAt: new Date(),
      };
      
      // When
      const paymentResult = Payment.createFromPrimitives(primitiveProps);
      
      // Then
      expect(paymentResult.isRight()).toBe(true);
      const payment = paymentResult.getRight();
      const events = payment.pullDomainEvents();
      expect(events).toHaveLength(1);
      expect(events[0]).toBeInstanceOf(PaymentCreatedEvent);
    });
  });
});
