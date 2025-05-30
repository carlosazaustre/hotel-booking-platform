import { ValidationError } from "../../../_shared/validation/validation-error";
import { MAX_CAPACITY, MIN_CAPACITY } from "./../value-objects/capacity";

export class CapacityRequiredError extends ValidationError {
  constructor(message = "Capacity is required") {
    super({ field: "capacity", message, code: "required" });
    this.name = "CapacityRequiredError";
  }
}

export class CapacityNotIntegerError extends ValidationError {
  constructor(message = "Capacity must be an integer") {
    super({ field: "capacity", message, code: "not_integer" });
    this.name = "CapacityNotIntegerError";
  }
}

export class CapacityTooLowError extends ValidationError {
  constructor(message = `Capacity must be at least ${MIN_CAPACITY}`) {
    super({ field: "capacity", message, code: "too_low" });
    this.name = "CapacityTooLowError";
  }
}

export class CapacityTooHighError extends ValidationError {
  constructor(message = `Capacity must not exceed ${MAX_CAPACITY}`) {
    super({ field: "capacity", message, code: "too_high" });
    this.name = "CapacityTooHighError";
  }
}
