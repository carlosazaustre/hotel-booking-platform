import { NegativeOrZeroPriceError } from "../errors/invalid-price.error";
import { Price } from "./price";

// Test data builders
function givenValidPrice(): number {
  return 100.0;
}
function givenZeroPrice(): number {
  return 0;
}
function givenNegativePrice(): number {
  return -10;
}
function givenHighPrecisionPrice(): number {
  return 12.34567;
}

describe("Price - Value Object", () => {
  it("should create a valid price", () => {
    // Given
    const validPrice = givenValidPrice();
    // When
    const result = Price.create(validPrice);
    // Then
    expect(Array.isArray(result)).toBe(false);
    const price = result as Price;
    expect(price).toBeInstanceOf(Price);
    expect(price.value).toBeDefined();
    expect(price.value).toBe(100.0);
  });

  it("should return an error for zero price", () => {
    const zeroPrice = givenZeroPrice();
    const result = Price.create(zeroPrice);
    expect(result).toEqual([new NegativeOrZeroPriceError()]);
  });

  it("should return an error for negative price", () => {
    const negativePrice = givenNegativePrice();
    const result = Price.create(negativePrice);
    expect(result).toEqual([new NegativeOrZeroPriceError()]);
  });

  it("should round price to two decimal places", () => {
    const highPrecisionPrice = givenHighPrecisionPrice();
    const result = Price.create(highPrecisionPrice);
    expect(Array.isArray(result)).toBe(false);
    const price = result as Price;
    expect(price).toBeInstanceOf(Price);
    expect(price.value).toBe(12.35);
  });

  it("should compare equality of prices", () => {
    const price1 = Price.create(givenValidPrice()) as Price;
    const price2 = Price.create(givenValidPrice()) as Price;
    const price3 = Price.create(50.0) as Price;

    expect(price1.equals(price2)).toBe(true);
    expect(price1.equals(price3)).toBe(false);
  });
});
