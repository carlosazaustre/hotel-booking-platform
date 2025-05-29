import type { ValidationError } from "../../../shared/validation/validation-error";
import { InvalidRoomTypeError, RoomTypeRequiredError } from "../errors/invalid-room-type.error";

const ALLOWED_ROOM_TYPES = ["single", "double", "suite", "triple", "quad", "family"];

export class RoomType {
  private constructor(private readonly _value: string) {}

  static create(type: string): RoomType | ValidationError[] {
    const errors: ValidationError[] = [];
    if (!type || typeof type !== "string" || type.trim() === "") {
      errors.push(new RoomTypeRequiredError("Room type is required"));
      return errors;
    }

    const normalized = type.trim().toLowerCase();
    if (!ALLOWED_ROOM_TYPES.includes(normalized)) {
      errors.push(new InvalidRoomTypeError("Invalid room type"));
      return errors;
    }

    return new RoomType(normalized);
  }

  get value(): string {
    return this._value;
  }

  equals(other: RoomType): boolean {
    return this._value === other._value;
  }

  toString(): string {
    return this._value;
  }
}
