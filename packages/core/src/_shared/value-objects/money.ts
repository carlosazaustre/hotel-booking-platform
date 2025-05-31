import { Either } from "../domain/either";
import { ValueObject } from "../domain/value-object";
import { InvalidCurrencyError, InvalidMoneyAmountError } from "../errors/invalid-money.error";
import type { ValidationError } from "../validation/validation-error";

export enum MoneyCurrencyValue {
  USD = "USD",
  EUR = "EUR",
  GBP = "GBP",
  JPY = "JPY",
  AUD = "AUD",
}

export interface MoneyProps {
  amount: number;
  currency: MoneyCurrencyValue;
}

export class Money extends ValueObject<MoneyProps> {
  private static readonly ALLOWED_CURRENCIES: string[] = Object.values(MoneyCurrencyValue);
  private constructor(
    public readonly amount: number,
    public readonly currency: MoneyCurrencyValue,
  ) {
    super({ amount, currency });
  }

  static create({ amount, currency }: MoneyProps): Either<ValidationError, Money> {
    if (typeof amount !== "number" || Number.isNaN(amount) || amount <= 0) {
      return Either.left(new InvalidMoneyAmountError());
    }

    if (!currency || typeof currency !== "string" || currency.trim() === "") {
      return Either.left(new InvalidCurrencyError());
    }

    if (!Money.ALLOWED_CURRENCIES.includes(currency)) {
      return Either.left(new InvalidCurrencyError());
    }

    const roundedAmount = Math.round(amount * 100) / 100; // Round to two decimal places
    const money = new Money(roundedAmount, currency as MoneyCurrencyValue);

    return Either.right(money);
  }

  equals(other: Money): boolean {
    if (!(other instanceof Money)) {
      return false;
    }
    return this.amount === other.amount && this.currency === other.currency;
  }

  toString(): string {
    return `${this.amount.toFixed(2)} ${this.currency}`;
  }
}
