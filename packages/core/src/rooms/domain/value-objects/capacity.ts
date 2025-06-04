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

/**
 * Represents the capacity of a hotel room as a value object.
 * 
 * Rules:
 * - Must be a positive integer between 1 and 10
 * - Cannot exceed the maximum capacity limit
 * - Must be at least the minimum capacity limit
 * 
 * @example
 * ```typescript
 * const capacity = Capacity.create(2);
 * if (capacity.isRight()) {
 *   console.log(capacity.getRight().value); // 2
 * }
 * ```
 */
export class Capacity extends ValueObject<number> {
  private constructor(value: number) {
    super(value);
  }

  /**
   * Creates a new Capacity instance with validation.
   * 
   * @param value - The capacity value as a number
   * @returns Either a ValidationError or a valid Capacity instance
   * 
   * @example
   * ```typescript
   * const capacity = Capacity.create(3);
   * if (capacity.isRight()) {
   *   console.log('Valid capacity:', capacity.getRight().value);
   * }
   * ```
   */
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
