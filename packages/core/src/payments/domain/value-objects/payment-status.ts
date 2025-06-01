import { Either } from "../../../_shared/domain/either";
import { ValueObject } from "../../../_shared/domain/value-object";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import { InvalidPaymentStatusError, RequiredPaymentStatusError } from "../errors/invalid-payment-status.error";

export enum PaymentStatusValues {
  PAID = "paid",
  PENDING = "pending",
  FAILED = "failed",
  REFUNDED = "refunded",
  CANCELLED = "cancelled",
}

export class PaymentStatus extends ValueObject<string> {
  private static VALID_STATUSES = Object.values(PaymentStatusValues);

  private constructor(value: string) {
    super(value);
    this.freeze();
  }

  static create(status: string): Either<ValidationError, PaymentStatus> {
    if (status === undefined || status === null || status.trim() === "") {
      return Either.left(new RequiredPaymentStatusError());
    }

    const normalized = status.trim().toLowerCase();
    if (!PaymentStatus.isValidStatus(normalized)) {
      return Either.left(new InvalidPaymentStatusError());
    }

    return Either.right(new PaymentStatus(normalized as PaymentStatusValues));
  }

  static isValidStatus(value: string): boolean {
    return PaymentStatus.VALID_STATUSES.includes(value as PaymentStatusValues);
  }

  static paid(): PaymentStatus {
    return new PaymentStatus(PaymentStatusValues.PAID);
  }
  static pending(): PaymentStatus {
    return new PaymentStatus(PaymentStatusValues.PENDING);
  }
  static failed(): PaymentStatus {
    return new PaymentStatus(PaymentStatusValues.FAILED);
  }
  static refunded(): PaymentStatus {
    return new PaymentStatus(PaymentStatusValues.REFUNDED);
  }
  static cancelled(): PaymentStatus {
    return new PaymentStatus(PaymentStatusValues.CANCELLED);
  }
  isPaid(): boolean {
    return this._value === PaymentStatusValues.PAID;
  }
  isPending(): boolean {
    return this._value === PaymentStatusValues.PENDING;
  }
  isFailed(): boolean {
    return this._value === PaymentStatusValues.FAILED;
  }
  isRefunded(): boolean {
    return this._value === PaymentStatusValues.REFUNDED;
  }
  isCancelled(): boolean {
    return this._value === PaymentStatusValues.CANCELLED;
  }
}
