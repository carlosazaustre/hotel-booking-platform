import {
  givenInvalidPaymentProviderString,
  givenValidPaymentProviderString,
  givenValidPaymentProviderUpperString,
} from "@/test/fixtures";
import { Provider } from "@/payments/domain/value-objects/provider";

describe("Provider - Value Object", () => {
  it("should create a valid Provider", () => {
    // Given
    const provider = givenValidPaymentProviderString();
    // When
    const paymentProvider = Provider.create(provider).getOrThrow();
    // Then
    expect(paymentProvider.value).toBe(provider);
  });

  it("should normalize the provider to lowercase", () => {
    // Given
    const provider = givenValidPaymentProviderUpperString();
    // When
    const paymentProvider = Provider.create(provider).getOrThrow();
    // Then
    expect(paymentProvider.value).toBe(provider.toLowerCase());
  });

  it("should return an error for empty provider", () => {
    // Given
    const emptyProvider = "";
    // When
    const result = Provider.create(emptyProvider);
    // Then
    expect(result.isLeft()).toBe(true);
    const error = result.getLeft();
    expect(error.name).toBe("RequiredPaymentProviderError");
    expect(error.field).toBe("provider");
  });

  it("should return an error for invalid provider", () => {
    // Given
    const invalidProvider = givenInvalidPaymentProviderString();
    // When
    const result = Provider.create(invalidProvider);
    // Then
    expect(result.isLeft()).toBe(true);
    const error = result.getLeft();
    expect(error.name).toBe("InvalidPaymentProviderError");
    expect(error.field).toBe("provider");
  });

  it("should compare equality with another Provider", () => {
    // Given
    const provider1 = Provider.create(givenValidPaymentProviderString()).getOrThrow();
    const provider2 = Provider.create(givenValidPaymentProviderString()).getOrThrow();
    const provider3 = Provider.create(givenValidPaymentProviderUpperString()).getOrThrow();

    // When & Then
    expect(provider1.equals(provider2)).toBe(true);
    expect(provider1.equals(provider3)).toBe(false);
  });
});
