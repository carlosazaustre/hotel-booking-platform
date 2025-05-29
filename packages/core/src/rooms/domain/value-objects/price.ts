import { ValueObject } from "../../../shared/domain/value-object";
import type { ValidationError } from "../../../shared/validation/validation-error";
import { NegativeOrZeroPriceError } from "../errors/invalid-price.error";

export class Price extends ValueObject<number> {
  private constructor(value: number) {
    super(value);
  }

  static create(value: number): Price | ValidationError[] {
    const errors: ValidationError[] = [];
    if (typeof value !== "number" || Number.isNaN(value) || value <= 0) {
      errors.push(new NegativeOrZeroPriceError());
      return errors;
    }

    // Normalize the value to two decimal places
    const normalized = Math.round(value * 100) / 100;

    return new Price(normalized);
  }

  toString(): string {
    return this._value.toFixed(2);
  }
}
