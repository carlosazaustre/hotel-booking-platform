import { Either } from "../../../_shared/domain/either";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import { Id } from "../../../_shared/value-objects/id";

export class BookingId extends Id {
  private constructor(_value: string) {
    super("booking", _value);
  }

  static generate(id?: string): Either<ValidationError, BookingId> {
    const result = Id.create({ type: "booking", id });

    return result.fold(
      (error) => Either.left(error),
      (validId) => Either.right(new BookingId(validId.value)),
    );
  }
}
