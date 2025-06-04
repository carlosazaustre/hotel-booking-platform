import { ValidationError } from "../../../_shared/validation/validation-error";
import { MAX_CAPACITY, MIN_CAPACITY } from "./../value-objects/capacity";

/**
 * Error thrown when room capacity is required but not provided.
 */
export class CapacityRequiredError extends ValidationError {
  constructor(message = "Capacity is required") {
    super({ field: "capacity", message, code: "required" });
    this.name = "CapacityRequiredError";
  }
}

/**
 * Error thrown when room capacity is not an integer value.
 */
export class CapacityNotIntegerError extends ValidationError {
  constructor(message = "Capacity must be an integer") {
    super({ field: "capacity", message, code: "not_integer" });
    this.name = "CapacityNotIntegerError";
  }
}

/**
 * Error thrown when room capacity is below the minimum allowed value.
 */
export class CapacityTooLowError extends ValidationError {
  constructor(message = `Capacity must be at least ${MIN_CAPACITY}`) {
    super({ field: "capacity", message, code: "too_low" });
    this.name = "CapacityTooLowError";
  }
}

/**
 * Error thrown when room capacity exceeds the maximum allowed value.
 */
export class CapacityTooHighError extends ValidationError {
  constructor(message = `Capacity must not exceed ${MAX_CAPACITY}`) {
    super({ field: "capacity", message, code: "too_high" });
    this.name = "CapacityTooHighError";
  }
}
