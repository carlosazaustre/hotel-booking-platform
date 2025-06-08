import { BookingId } from "@/bookings/domain/value-objects/booking-id";
import { AggregateRoot } from "@/shared/domain/aggregate-root";
import { Either } from "@/shared/domain/either";
import type { ValidationError } from "@/shared/validation/validation-error";
import { Money, type MoneyCurrencyValue } from "@/shared/value-objects/money";
import { UserId } from "@/users/domain/value-objects/user-id";
import { InvalidPaymentAmountError, RequiredPaymentPropertiesError } from "../errors/invalid-payment.error";
import { PaymentCompletedEvent } from "../events/payment-completed.event";
import { PaymentCreatedEvent } from "../events/payment-created.event";
import { PaymentFailedEvent } from "../events/payment-failed.event";
import { PaymentRefundedEvent } from "../events/payment-refunded.event";
import { PaymentId } from "../value-objects/payment-id";
import { PaymentStatus } from "../value-objects/payment-status";
import { Provider } from "../value-objects/provider";

/**
 * Payment entity representing a financial transaction related to a booking.
 * Rules:
 * 1. A payment must have a valid amount.
 * 2. A payment must be associated with a booking and a user.
 * 3. A payment can have a provider and an optional transaction ID.
 * 4. A payment can have different statuses: pending, paid, failed, refunded.
 * 5. A payment must have 'pending' status when created.
 * 6. A payment can be marked as completed, failed, or refunded.
 * 7. A payment can only be marked as completed if it is currently pending.
 * 8. A payment can only be marked as failed if it is currently pending.
 * 9. A payment can only be refunded if it is currently paid.
 */

export interface PaymentProps {
  id?: PaymentId; // Optional for creation, will be generated if not provided
  bookingId: BookingId;
  userId: UserId;
  provider: Provider;
  providerTransactionId?: string;
  amount: Money;
  createdAt: Date;
  completedAt?: Date;
  failedAt?: Date;
  refundedAt?: Date;
}

export interface PaymentPrimitiveProps {
  id?: string; // Optional for creation, will be generated if not provided
  bookingId: string;
  userId: string;
  provider: string;
  providerTransactionId?: string;
  amountValue: number;
  amountCurrency: string;
  createdAt: Date;
  completedAt?: Date;
  failedAt?: Date;
  refundedAt?: Date;
}

export class Payment extends AggregateRoot {
  private constructor(
    public readonly id: PaymentId,
    public readonly bookingId: BookingId,
    public readonly userId: UserId,
    private _amount: Money,
    private _status: PaymentStatus,
    public readonly provider: Provider,
    public readonly providerTransactionId?: string,
    public createdAt: Date = new Date(),
    public completedAt?: Date,
    public failedAt?: Date,
    public refundedAt?: Date,
  ) {
    super();
  }

  static create(props: PaymentProps): Either<ValidationError, Payment> {
    if (!props.amount) {
      return Either.left(new InvalidPaymentAmountError());
    }

    if (!props.bookingId || !props.userId || !props.provider) {
      return Either.left(new RequiredPaymentPropertiesError());
    }

    const status = PaymentStatus.pending();
    const paymentId = props.id || PaymentId.generate().getOrThrow();
    const validPayment = new Payment(
      paymentId,
      props.bookingId,
      props.userId,
      props.amount,
      status,
      props.provider,
      props.providerTransactionId,
      props.createdAt,
      props.completedAt,
      props.failedAt,
      props.refundedAt,
    );

    validPayment.addDomainEvent(new PaymentCreatedEvent(paymentId, props.userId, props.amount));
    return Either.right(validPayment);
  }

  static createFromPrimitives(props: PaymentPrimitiveProps): Either<ValidationError, Payment> {
    // Create value objects from primitive data
    const paymentIdResult = props.id ? PaymentId.generate(props.id) : PaymentId.generate();
    if (paymentIdResult.isLeft()) {
      return Either.left(paymentIdResult.getLeft());
    }

    const bookingIdResult = BookingId.generate(props.bookingId);
    if (bookingIdResult.isLeft()) {
      return Either.left(bookingIdResult.getLeft());
    }

    const userIdResult = UserId.generate(props.userId);
    if (userIdResult.isLeft()) {
      return Either.left(userIdResult.getLeft());
    }

    const providerResult = Provider.create(props.provider);
    if (providerResult.isLeft()) {
      return Either.left(providerResult.getLeft());
    }

    const amountResult = Money.create({
      amount: props.amountValue,
      currency: props.amountCurrency as MoneyCurrencyValue,
    });
    if (amountResult.isLeft()) {
      return Either.left(amountResult.getLeft());
    }

    const paymentId = paymentIdResult.getRight();
    const bookingId = bookingIdResult.getRight();
    const userId = userIdResult.getRight();
    const provider = providerResult.getRight();
    const amount = amountResult.getRight();

    // Apply same validation logic as original create method
    if (!amount) {
      return Either.left(new InvalidPaymentAmountError());
    }

    const status = PaymentStatus.pending();
    const validPayment = new Payment(
      paymentId,
      bookingId,
      userId,
      amount,
      status,
      provider,
      props.providerTransactionId,
      props.createdAt,
      props.completedAt,
      props.failedAt,
      props.refundedAt,
    );

    validPayment.addDomainEvent(new PaymentCreatedEvent(paymentId, userId, amount));
    return Either.right(validPayment);
  }

  get status(): PaymentStatus {
    return this._status;
  }

  get amount(): Money {
    return this._amount;
  }

  markCompleted(): void {
    if (!this._status.equals(PaymentStatus.pending())) {
      throw new Error("Cannot mark payment as completed if it is not pending.");
    }
    this._status = PaymentStatus.paid();
    this.completedAt = new Date();
    this.addDomainEvent(new PaymentCompletedEvent(this.id, this.userId, this._amount));
  }

  markFailed(reason?: string): void {
    if (!this._status.equals(PaymentStatus.pending())) {
      throw new Error("Cannot mark payment as failed if it is not pending.");
    }
    this._status = PaymentStatus.failed();
    this.failedAt = new Date();
    this.addDomainEvent(new PaymentFailedEvent(this.id, this.userId, this._amount, reason));
  }

  refund(reason?: string): void {
    if (!this._status.equals(PaymentStatus.paid())) {
      throw new Error("Cannot refund a payment that is not paid.");
    }
    this._status = PaymentStatus.refunded();
    this.refundedAt = new Date();
    this.addDomainEvent(new PaymentRefundedEvent(this.id, this.userId, this._amount, reason));
  }

  equals(other: Payment): boolean {
    return this.id.equals(other.id);
  }
}
