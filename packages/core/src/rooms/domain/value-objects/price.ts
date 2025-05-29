import type { ValidationError } from "../../../shared/validation/validation-error";
import { NegativeOrZeroPriceError } from "../errors/invalid-price.error";

export class Price {
  private constructor(private readonly _value: number) {}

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

  get value(): number {
    return this._value;
  }

  equals(other: Price): boolean {
    return this._value === other.value;
  }

  toString(): string {
    return this._value.toFixed(2);
  }
}
