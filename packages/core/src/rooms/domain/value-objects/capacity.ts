import { Either } from "../../../_shared/domain/either";
import { ValueObject } from "../../../_shared/domain/value-object";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import {
  CapacityNotIntegerError,
  CapacityRequiredError,
  CapacityTooHighError,
  CapacityTooLowError,
} from "../errors/invalid-capacity.error";

export const MIN_CAPACITY = 1;
export const MAX_CAPACITY = 10;

export class Capacity extends ValueObject<number> {
  private constructor(value: number) {
    super(value);
  }

  static create(value: number): Either<ValidationError, Capacity> {
    if (value === undefined || value === null) {
      return Either.left(new CapacityRequiredError());
    }

    if (!Number.isInteger(value)) {
      return Either.left(new CapacityNotIntegerError());
    }

    if (value < MIN_CAPACITY) {
      return Either.left(new CapacityTooLowError());
    }

    if (value > MAX_CAPACITY) {
      return Either.left(new CapacityTooHighError());
    }

    return Either.right(new Capacity(value));
  }
}
