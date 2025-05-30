import { Either } from "../../../shared/domain/either";
import type { ValidationError } from "../../../shared/validation/validation-error";
import { Id } from "../../../shared/value-objects/id";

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
