import { ValidationError } from "../../../_shared/validation/validation-error";

export class InvalidPaymentAmountError extends ValidationError {
  constructor(message = "Missing required payment amount") {
    super({ field: "amount", message, code: "invalid_payment_amount" });
    this.name = "InvalidPaymentAmountError";
  }
}

export class RequiredPaymentPropertiesError extends ValidationError {
  constructor(message = "Missing required payment properties") {
    super({ field: "payment", message, code: "required_payment_properties" });
    this.name = "RequiredPaymentPropertiesError";
  }
}
