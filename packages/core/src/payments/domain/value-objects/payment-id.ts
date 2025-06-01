import { Either } from "../../../_shared/domain/either";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import { Id } from "../../../_shared/value-objects/id";

export class PaymentId extends Id {
  private constructor(_value: string) {
    super("payment", _value);
  }

  static generate(id?: string): Either<ValidationError, PaymentId> {
    const result = Id.create({ type: "payment", id });

    return result.fold(
      (error) => Either.left(error),
      (validId) => Either.right(new PaymentId(validId.value)),
    );
  }
}
