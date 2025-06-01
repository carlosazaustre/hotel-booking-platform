import type { DomainEvent } from "../../../_shared/domain/domain-event";
import type { Money } from "../../../_shared/value-objects/money";
import type { UserId } from "../../../users/domain/value-objects/user-id";
import type { PaymentId } from "../value-objects/payment-id";

export class PaymentRefundedEvent implements DomainEvent {
  public readonly occurredOn: Date;

  constructor(
    public readonly paymentId: PaymentId,
    public readonly userId: UserId,
    public readonly amount: Money,
    public readonly reason?: string,
  ) {
    this.occurredOn = new Date();
  }

  eventName(): string {
    return "payment.refunded";
  }

  aggregateId(): string {
    return this.paymentId.value;
  }
}
