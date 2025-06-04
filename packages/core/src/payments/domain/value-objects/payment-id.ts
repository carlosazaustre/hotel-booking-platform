import { Either } from "../../../_shared/domain/either";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import { Id } from "../../../_shared/value-objects/id";

/**
 * Represents a unique identifier for a payment.
 * 
 * Extends the base Id class with payment-specific typing.
 * Can generate a new unique ID or validate an existing one.
 * 
 * @example
 * ```typescript
 * // Generate a new payment ID
 * const paymentId = PaymentId.generate();
 * if (paymentId.isRight()) {
 *   console.log('New payment ID:', paymentId.getRight().value);
 * }
 * 
 * // Use existing ID
 * const existingId = PaymentId.generate("existing-uuid");
 * ```
 */
export class PaymentId extends Id {
  private constructor(_value: string) {
    super("payment", _value);
  }

  /**
   * Generates a new PaymentId with optional existing ID validation.
   * 
   * @param id - Optional existing ID string to validate, or generates new UUID if not provided
   * @returns Either a ValidationError or a valid PaymentId instance
   * 
   * @example
   * ```typescript
   * // Generate new ID
   * const newId = PaymentId.generate();
   * 
   * // Validate existing ID
   * const existingId = PaymentId.generate("550e8400-e29b-41d4-a716-446655440000");
   * ```
   */
  static generate(id?: string): Either<ValidationError, PaymentId> {
    const result = Id.create({ type: "payment", id });

    return result.fold(
      (error) => Either.left(error),
      (validId) => Either.right(new PaymentId(validId.value)),
    );
  }
}
