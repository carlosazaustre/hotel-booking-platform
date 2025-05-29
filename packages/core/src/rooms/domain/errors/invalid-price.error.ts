import { ValidationError } from "../../../shared/validation/validation-error";

export class NegativeOrZeroPriceError extends ValidationError {
  constructor(message = "Price must be a positive number greater than zero") {
    super({ field: "price", message, code: "negative_or_zero" });
    this.name = "NegativeOrZeroPriceError";
  }
}
