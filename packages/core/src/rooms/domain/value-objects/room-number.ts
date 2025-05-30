import { Either } from "../../../_shared/domain/either";
import { ValueObject } from "../../../_shared/domain/value-object";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import { InvalidRoomNumberFormatError, RoomNumberRequiredError } from "../errors/invalid-room-number.error";

export class RoomNumber extends ValueObject<string> {
  private constructor(value: string) {
    super(value);
    this.freeze();
  }

  static create(number: string): Either<ValidationError, RoomNumber> {
    if (!number || typeof number !== "string" || number.trim() === "") {
      return Either.left(new RoomNumberRequiredError());
    }

    const normalized = number.trim().toUpperCase();
    const isValidFormat = /^[A-Z0-9]{1,8}$/.test(normalized);

    if (!isValidFormat) {
      return Either.left(new InvalidRoomNumberFormatError());
    }

    return Either.right(new RoomNumber(normalized));
  }
}
