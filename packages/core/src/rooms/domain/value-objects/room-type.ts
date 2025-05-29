import { ValueObject } from "../../../shared/domain/value-object";
import type { ValidationError } from "../../../shared/validation/validation-error";
import { InvalidRoomTypeError, RoomTypeRequiredError } from "../errors/invalid-room-type.error";

const ALLOWED_ROOM_TYPES = ["single", "double", "suite", "triple", "quad", "family"];

export class RoomType extends ValueObject<string> {
  private constructor(value: string) {
    super(value);
  }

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
}
