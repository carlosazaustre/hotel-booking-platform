import { Either } from "../domain/either";
import { ValueObject } from "../domain/value-object";
import { InvalidCurrencyError, InvalidMoneyAmountError } from "../errors/invalid-money.error";
import type { ValidationError } from "../validation/validation-error";

/**
 * Enum representing supported currency values.
 */
export enum MoneyCurrencyValue {
  USD = "USD",
  EUR = "EUR",
  GBP = "GBP",
  JPY = "JPY",
  AUD = "AUD",
}

/**
 * Properties required to create a Money instance.
 */
export interface MoneyProps {
  /** The monetary amount (must be positive) */
  amount: number;
  /** The currency code */
  currency: MoneyCurrencyValue;
}

/**
 * Represents a monetary amount with currency as a value object.
 * 
 * Rules:
 * - Amount must be a positive number
 * - Currency must be one of the supported currencies
 * - Amount is automatically rounded to 2 decimal places
 * - Provides equality comparison and string formatting
 * 
 * @example
 * ```typescript
 * const price = Money.create({ amount: 99.99, currency: MoneyCurrencyValue.USD });
 * if (price.isRight()) {
 *   console.log(price.getRight().toString()); // "99.99 USD"
 * }
 * ```
 */
export class Money extends ValueObject<MoneyProps> {
  private static readonly ALLOWED_CURRENCIES: string[] = Object.values(MoneyCurrencyValue);
  private constructor(
    public readonly amount: number,
    public readonly currency: MoneyCurrencyValue,
  ) {
    super({ amount, currency });
  }

  /**
   * Creates a new Money instance with validation.
   * 
   * @param props - Object containing amount and currency
   * @returns Either a ValidationError or a valid Money instance
   * 
   * @example
   * ```typescript
   * const money = Money.create({ amount: 150.50, currency: MoneyCurrencyValue.EUR });
   * if (money.isRight()) {
   *   const validMoney = money.getRight();
   *   console.log(`Amount: ${validMoney.amount}, Currency: ${validMoney.currency}`);
   * }
   * ```
   */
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

  /**
   * Compares this Money instance with another for equality.
   * 
   * @param other - The Money instance to compare with
   * @returns True if both amount and currency are equal
   */
  equals(other: Money): boolean {
    if (!(other instanceof Money)) {
      return false;
    }
    return this.amount === other.amount && this.currency === other.currency;
  }

  /**
   * Returns a formatted string representation of the money.
   * 
   * @returns A string in the format "amount currency" (e.g., "99.99 USD")
   */
  toString(): string {
    return `${this.amount.toFixed(2)} ${this.currency}`;
  }
}
