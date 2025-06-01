import { AggregateRoot } from "../../../_shared/domain/aggregate-root";
import { Either } from "../../../_shared/domain/either";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import type { Money } from "../../../_shared/value-objects/money";
import type { BookingId } from "../../../bookings/domain/value-objects/booking-id";
import type { UserId } from "../../../users/domain/value-objects/user-id";
import { InvalidPaymentAmountError, RequiredPaymentPropertiesError } from "../errors/invalid-payment.error";
import { PaymentCompletedEvent } from "../events/payment-completed.event";
import { PaymentCreatedEvent } from "../events/payment-created.event";
import { PaymentFailedEvent } from "../events/payment-failed.event";
import { PaymentRefundedEvent } from "../events/payment-refunded.event";
import { PaymentId } from "../value-objects/payment-id";
import { PaymentStatus } from "../value-objects/payment-status";
import type { Provider } from "../value-objects/provider";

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
