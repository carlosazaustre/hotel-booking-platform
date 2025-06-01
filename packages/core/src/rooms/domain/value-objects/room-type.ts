import { Either } from "../../../_shared/domain/either";
import { ValueObject } from "../../../_shared/domain/value-object";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import { InvalidRoomTypeError, RoomTypeRequiredError } from "../errors/invalid-room-type.error";

export type RoomTypeValue = "single" | "double" | "suite" | "triple" | "quad" | "family";

export class RoomType extends ValueObject<string> {
  private static readonly ALLOWED_ROOM_TYPES = [
    "single",
    "double",
    "suite",
    "triple",
    "quad",
    "family",
  ] as RoomTypeValue[];

  private constructor(value: string) {
    super(value);
  }

  static create(type: string): Either<ValidationError, RoomType> {
    if (!type || typeof type !== "string" || type.trim() === "") {
      return Either.left(new RoomTypeRequiredError());
    }

    const normalized = type.trim().toLowerCase();
    if (!RoomType.ALLOWED_ROOM_TYPES.includes(normalized as RoomTypeValue)) {
      return Either.left(new InvalidRoomTypeError());
    }

    return Either.right(new RoomType(normalized));
  }
}
