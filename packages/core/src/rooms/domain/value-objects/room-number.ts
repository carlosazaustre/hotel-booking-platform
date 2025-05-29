import type { ValidationError } from "../../../shared/validation/validation-error";
import { InvalidRoomNumberFormatError, RoomNumberRequiredError } from "../errors/invalid-room-number.error";

export class RoomNumber {
  private constructor(private readonly _value: string) {}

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

  get value(): string {
    return this._value;
  }

  equals(other: RoomNumber): boolean {
    return this._value === other.value;
  }

  toString(): string {
    return this._value;
  }
}
