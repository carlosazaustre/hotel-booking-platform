import { ValidationError } from "../../../_shared/validation/validation-error";

export class NegativeOrZeroPriceError extends ValidationError {
  constructor(message = "Price must be a positive number greater than zero") {
    super({ field: "price", message, code: "negative_or_zero" });
    this.name = "NegativeOrZeroPriceError";
  }
}

export class PriceRequiredError extends ValidationError {
  constructor(message = "Price is required") {
    super({ field: "price", message, code: "required" });
    this.name = "PriceRequiredError";
  }
}

export class InvalidPriceError extends ValidationError {
  constructor(message = "Invalid price format") {
    super({ field: "price", message, code: "invalid_format" });
    this.name = "InvalidPriceError";
  }
}

export class PriceTooHighPrecisionError extends ValidationError {
  constructor(message = "Price exceeds maximum allowed precision") {
    super({ field: "price", message, code: "too_high_precision" });
    this.name = "PriceTooHighPrecisionError";
  }
}
