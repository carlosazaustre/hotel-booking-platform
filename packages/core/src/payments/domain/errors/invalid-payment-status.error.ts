import { readFileSync } from "node:fs";
import { ValidationError } from "../../../_shared/validation/validation-error";

export class RequiredPaymentStatusError extends ValidationError {
  constructor(message = "Payment status is required") {
    super({ field: "status", message, code: "required_payment_status" });
    this.name = "RequiredPaymentStatusError";
  }
}

export class InvalidPaymentStatusError extends ValidationError {
  constructor(message = "Invalid payment status") {
    super({ field: "status", message, code: "invalid_payment_status" });
    this.name = "InvalidPaymentStatusError";
  }
}
