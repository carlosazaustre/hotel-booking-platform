import {
  givenHighPrecisionMoneyProps,
  givenInvalidCurrencyProps,
  givenNegativeMoneyProps,
  givenValidMoneyProps,
  givenZeroMoneyProps,
} from "@/test/fixtures";
import { Money } from "@/shared/domain/value-objects/money";

describe("Money - Value Object", () => {
  it("should create a valid money value", () => {
    // Given
    const { amount, currency } = givenValidMoneyProps();
    // When
    const money = Money.create({ amount, currency }).getOrThrow();
    // Then
    expect(money.amount).toBe(amount);
    expect(money.currency).toBe(currency);
  });

  it("should return an error for zero amount", () => {
    // Given
    const { amount, currency } = givenZeroMoneyProps();
    // When
    const result = Money.create({ amount, currency });
    // Then
    expect(result.isLeft()).toBe(true);
    const error = result.getLeft();
    expect(error.name).toBe("InvalidMoneyAmountError");
    expect(error.message).toBe("Money amount must be greater than zero");
  });

  it("should return an error for negative amount", () => {
    // Given
    const { amount, currency } = givenNegativeMoneyProps();
    // When
    const result = Money.create({ amount, currency });
    // Then
    expect(result.isLeft()).toBe(true);
    const error = result.getLeft();
    expect(error.name).toBe("InvalidMoneyAmountError");
    expect(error.message).toBe("Money amount must be greater than zero");
  });

  it("should return an error for invalid currency", () => {
    // Given
    const { amount, currency } = givenInvalidCurrencyProps();
    // When
    // biome-ignore lint/suspicious/noExplicitAny: <It is necessary to cast currency to any for testing purposes>
    const result = Money.create({ amount, currency: currency as any });
    // Then
    expect(result.isLeft()).toBe(true);
    const error = result.getLeft();
    expect(error.name).toBe("InvalidCurrencyError");
    expect(error.message).toBe("Invalid currency code");
  });

  it("should round amounts to two decimal places", () => {
    // Given
    const { amount, currency } = givenHighPrecisionMoneyProps();
    // When
    const money = Money.create({ amount, currency }).getOrThrow();
    // Then
    expect(money.amount).toBe(20.0); // Check precision up to 2 decimal places
  });

  it("should compare equality of money objects", () => {
    // Given
    const { amount, currency } = givenValidMoneyProps();
    const money1 = Money.create({ amount, currency }).getOrThrow();

    const money2 = Money.create({ amount, currency }).getOrThrow();

    // When
    const areEqual1 = money1.equals(money2);
    // Then
    expect(areEqual1).toBe(true);
  });
});
