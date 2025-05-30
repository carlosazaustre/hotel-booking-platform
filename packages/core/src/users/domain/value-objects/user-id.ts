import { Either } from "../../../_shared/domain/either";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import { Id } from "../../../_shared/value-objects/id";

export class UserId extends Id {
  private constructor(_value: string) {
    super("user", _value);
  }

  static generate(id?: string): Either<ValidationError, UserId> {
    const result = Id.create({ type: "user", id });

    return result.fold(
      (error) => Either.left(error),
      (validId) => Either.right(new UserId(validId.value)),
    );
  }
}
