import { ValidationError } from "../../../_shared/validation/validation-error";

export class RequiredPaymentProviderError extends ValidationError {
  constructor(message = "Payment provider is required") {
    super({ field: "provider", message, code: "required_payment_provider" });
    this.name = "RequiredPaymentProviderError";
  }
}

export class InvalidPaymentProviderError extends ValidationError {
  constructor(message = "Invalid payment provider") {
    super({ field: "provider", message, code: "invalid_payment_provider" });
    this.name = "InvalidPaymentProviderError";
  }
}
