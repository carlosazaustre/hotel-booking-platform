import { ValidationError } from "../validation/validation-error";

/**
 * Error thrown when a money amount is invalid (zero, negative, or NaN).
 */
export class InvalidMoneyAmountError extends ValidationError {
  constructor() {
    super({ field: "amount", message: "Money amount must be greater than zero", code: "invalid_money_amount" });
    this.name = "InvalidMoneyAmountError";
  }
}

/**
 * Error thrown when a currency code is invalid or not supported.
 */
export class InvalidCurrencyError extends ValidationError {
  constructor() {
    super({ field: "currency", message: "Invalid currency code", code: "invalid_currency" });
    this.name = "InvalidCurrencyError";
  }
}
