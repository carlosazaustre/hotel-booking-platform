import { Money, MoneyCurrencyValue } from "../../../src/_shared/value-objects/money";

// Money specific primitive builders
export function givenValidMoneyProps() {
  return {
    amount: 100,
    currency: MoneyCurrencyValue.USD,
  };
}
export function givenZeroMoneyProps() {
  return {
    amount: 0,
    currency: MoneyCurrencyValue.EUR,
  };
}
export function givenNegativeMoneyProps() {
  return {
    amount: -100,
    currency: MoneyCurrencyValue.USD,
  };
}
export function givenInvalidCurrencyProps() {
  return {
    amount: 100,
    currency: "XXX", // Invalid currency
  };
}
export function givenHighPrecisionMoneyProps() {
  return {
    amount: 19.9999,
    currency: MoneyCurrencyValue.USD,
  };
}

export function givenValidMoney() {
  return Money.create(givenValidMoneyProps()).getOrThrow();
}
