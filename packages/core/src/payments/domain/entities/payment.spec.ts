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
    expect(payment.id.value).toBe(props.id);
    expect(payment.bookingId.value).toBe(props.bookingId);
    expect(payment.userId.value).toBe(props.userId);
    expect(payment.amount.amount).toBe(props.amountValue);
    expect(payment.amount.currency).toBe(props.amountCurrency);
    expect(payment.status.value).toBe("pending");
    expect(payment.provider.value).toBe(props.provider);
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
});
