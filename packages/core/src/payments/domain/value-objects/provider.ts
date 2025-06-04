import { Either } from "../../../_shared/domain/either";
import { ValueObject } from "../../../_shared/domain/value-object";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import { InvalidPaymentProviderError, RequiredPaymentProviderError } from "../errors/invalid-payment-provider.error";

/**
 * Type definition for supported payment providers.
 */
export type PaymentProviderType = "stripe" | "paypal";

/**
 * Represents a payment provider as a value object.
 * 
 * Valid providers: stripe, paypal.
 * Input is normalized by trimming whitespace and converting to lowercase.
 * 
 * @example
 * ```typescript
 * const provider = Provider.create("STRIPE");
 * if (provider.isRight()) {
 *   console.log(provider.getRight().value); // "stripe"
 * }
 * 
 * // Check allowed providers
 * console.log(Provider.allowedProviders()); // ["stripe", "paypal"]
 * ```
 */
export class Provider extends ValueObject<string> {
  private static readonly VALID_PROVIDERS: PaymentProviderType[] = ["stripe", "paypal"];

  private constructor(value: string) {
    super(value);
  }

  /**
   * Creates a new Provider instance with validation and normalization.
   * 
   * @param provider - The payment provider as a string (case-insensitive)
   * @returns Either a ValidationError or a valid Provider instance
   * 
   * @example
   * ```typescript
   * const provider = Provider.create("PayPal");
   * if (provider.isRight()) {
   *   console.log('Valid provider:', provider.getRight().value); // "paypal"
   * }
   * ```
   */
  static create(provider: string): Either<ValidationError, Provider> {
    if (provider === undefined || provider === null || provider.trim() === "") {
      return Either.left(new RequiredPaymentProviderError());
    }

    const normalized = provider.trim().toLowerCase();
    if (!Provider.isValidProvider(normalized)) {
      return Either.left(new InvalidPaymentProviderError());
    }

    return Either.right(new Provider(normalized));
  }

  /**
   * Checks if a string represents a valid payment provider.
   * 
   * @param value - The provider string to validate
   * @returns True if the provider is supported
   */
  static isValidProvider(value: string): boolean {
    return Provider.VALID_PROVIDERS.includes(value as PaymentProviderType);
  }

  /**
   * Gets the provider value with proper typing.
   * 
   * @returns The payment provider type
   */
  get value(): PaymentProviderType {
    return this._value as PaymentProviderType;
  }

  /**
   * Returns the list of all supported payment providers.
   * 
   * @returns Array of supported payment provider types
   */
  static allowedProviders(): PaymentProviderType[] {
    return Provider.VALID_PROVIDERS;
  }
}
