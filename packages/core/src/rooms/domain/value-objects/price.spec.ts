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
    const priceValue = givenValidPrice();
    // When
    const result = Price.create(priceValue);
    // Then
    expect(result.isRight()).toBe(true);
    const price = result.getOrThrow();
    expect(price).toBeInstanceOf(Price);
    expect(price.value).toBe(priceValue);
  });

  it("should accept zero as valid price", () => {
    // Given
    const priceValue = givenZeroPrice();
    // When
    const result = Price.create(priceValue);
    // Then
    expect(result.isRight()).toBe(true);
    const price = result.getOrThrow();
    expect(price.value).toBe(0);
  });

  it("should return an error for negative price", () => {
    // Given
    const priceValue = givenNegativePrice();
    // When
    const result = Price.create(priceValue);
    // Then
    expect(result.isLeft()).toBe(true);
    const error = result.getLeft();
    expect(error.name).toBe("NegativeOrZeroPriceError");
    expect(error.field).toBe("price");
    expect(error.message).toBe("Price must be a positive number greater than zero");
  });

  it("should create a Price with a value provided for high precision decimals", () => {
    // Given
    const priceValue = givenHighPrecisionPrice();
    // When
    const result = Price.create(priceValue);
    // Then
    expect(result.isRight()).toBe(true);
    const price = result.getRight();
    expect(price).toBeInstanceOf(Price);
    expect(price.value).toBe(12.35);
    expect(price.toString()).toBe("12.35");
  });

  it("should format price with 2 decimal places in toString", () => {
    // Given
    const result = Price.create(100);
    // When & Then
    expect(result.isRight()).toBe(true);
    const price = result.getOrThrow();
    expect(price.toString()).toBe("100.00");
  });

  it("should compare equality of prices", () => {
    // Given
    const result1 = Price.create(100.5);
    const result2 = Price.create(100.5);
    const result3 = Price.create(200.75);
    // When & Then
    expect(result1.isRight()).toBe(true);
    expect(result2.isRight()).toBe(true);
    expect(result3.isRight()).toBe(true);

    const price1 = result1.getOrThrow();
    const price2 = result2.getOrThrow();
    const price3 = result3.getOrThrow();

    expect(price1.equals(price2)).toBe(true);
    expect(price1.equals(price3)).toBe(false);
  });
});
