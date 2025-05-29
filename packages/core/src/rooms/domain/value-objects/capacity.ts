import type { ValidationError } from "../../../shared/validation/validation-error";
import {
  CapacityNotIntegerError,
  CapacityRequiredError,
  CapacityTooHighError,
  CapacityTooLowError,
} from "../errors/invalid-capacity.error";

export const MIN_CAPACITY = 1;
export const MAX_CAPACITY = 10;

export class Capacity {
  private constructor(private readonly _value: number) {}

  static create(value: number): Capacity | ValidationError[] {
    const errors: ValidationError[] = [];

    if (value === undefined || value === null) {
      errors.push(new CapacityRequiredError());
      return errors;
    }

    if (!Number.isInteger(value)) {
      errors.push(new CapacityNotIntegerError());
      return errors;
    }

    if (value < MIN_CAPACITY) {
      errors.push(new CapacityTooLowError());
      return errors;
    }

    if (value > MAX_CAPACITY) {
      errors.push(new CapacityTooHighError());
      return errors;
    }

    return new Capacity(value);
  }

  get value(): number {
    return this._value;
  }

  equals(other: Capacity): boolean {
    return this._value === other._value;
  }

  toString(): string {
    return this._value.toString();
  }
}
