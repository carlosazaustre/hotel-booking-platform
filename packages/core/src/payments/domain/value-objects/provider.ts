import { Either } from "../../../_shared/domain/either";
import { ValueObject } from "../../../_shared/domain/value-object";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import { InvalidPaymentProviderError, RequiredPaymentProviderError } from "../errors/invalid-payment-provider.error";

export type PaymentProviderType = "stripe" | "paypal";

export class Provider extends ValueObject<string> {
  private static readonly VALID_PROVIDERS: PaymentProviderType[] = ["stripe", "paypal"];

  private constructor(value: string) {
    super(value);
  }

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

  static isValidProvider(value: string): boolean {
    return Provider.VALID_PROVIDERS.includes(value as PaymentProviderType);
  }

  get value(): PaymentProviderType {
    return this._value as PaymentProviderType;
  }

  static allowedProviders(): PaymentProviderType[] {
    return Provider.VALID_PROVIDERS;
  }
}
