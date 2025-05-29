import { ValueObject } from "../../../shared/domain/value-object";
import type { ValidationError } from "../../../shared/validation/validation-error";
import { InvalidRoomNumberFormatError, RoomNumberRequiredError } from "../errors/invalid-room-number.error";

export class RoomNumber extends ValueObject<string> {
  private constructor(value: string) {
    super(value);
  }

  static create(number: string): RoomNumber | ValidationError[] {
    const errors: ValidationError[] = [];
    if (!number || typeof number !== "string" || number.trim() === "") {
      errors.push(new RoomNumberRequiredError());
      return errors;
    }

    const normalized = number.trim().toUpperCase();
    const isValidFormat = /^[A-Z0-9]{1,8}$/.test(normalized);

    if (!isValidFormat) {
      errors.push(new InvalidRoomNumberFormatError());
      return errors;
    }

    return new RoomNumber(normalized);
  }
}
