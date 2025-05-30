import { Either } from "../../../_shared/domain/either";
import { ValueObject } from "../../../_shared/domain/value-object";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import {
  InvalidPriceError,
  NegativeOrZeroPriceError,
  PriceRequiredError,
  PriceTooHighPrecisionError,
} from "../errors/invalid-price.error";

export const MIN_PRICE = 0;
export const MAX_PRECISION = 2;

export class Price extends ValueObject<number> {
  private constructor(value: number) {
    super(value);
    this.freeze();
  }

  static create(value: number): Either<ValidationError, Price> {
    if (value === undefined || value === null) {
      return Either.left(new PriceRequiredError());
    }

    if (typeof value !== "number" || Number.isNaN(value)) {
      return Either.left(new InvalidPriceError());
    }

    if (value < MIN_PRICE) {
      return Either.left(new NegativeOrZeroPriceError());
    }

    // Normalize the value, rounding it to two decimal places
    const normalizedValue = Math.round(value * 100) / 100;
    if (normalizedValue.toFixed(MAX_PRECISION) !== value.toFixed(MAX_PRECISION)) {
      return Either.left(new PriceTooHighPrecisionError());
    }

    return Either.right(new Price(normalizedValue));
  }

  toString(): string {
    return this._value.toFixed(2);
  }
}
