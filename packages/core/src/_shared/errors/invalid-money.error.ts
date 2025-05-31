import { ValidationError } from "../validation/validation-error";

export class InvalidMoneyAmountError extends ValidationError {
  constructor() {
    super({ field: "amount", message: "Money amount must be greater than zero", code: "invalid_money_amount" });
    this.name = "InvalidMoneyAmountError";
  }
}

export class InvalidCurrencyError extends ValidationError {
  constructor() {
    super({ field: "currency", message: "Invalid currency code", code: "invalid_currency" });
    this.name = "InvalidCurrencyError";
  }
}
