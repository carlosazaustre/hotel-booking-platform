import { Either } from "../../../_shared/domain/either";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import { Id } from "../../../_shared/value-objects/id";

export class RoomId extends Id {
  private constructor(_value: string) {
    super("room", _value);
  }

  static generate(id?: string): Either<ValidationError, RoomId> {
    const result = Id.create({ type: "room", id });

    return result.fold(
      (error) => Either.left(error),
      (validId) => Either.right(new RoomId(validId.value)),
    );
  }
}
