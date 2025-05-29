import type { InvalidIdError } from "../../../shared/errors/invalid-id.error";
import { Id } from "../../../shared/value-objects/id";

export class RoomId extends Id {
  private constructor(_value: string) {
    super("room", _value);
  }

  static generate(id?: string): RoomId | InvalidIdError[] {
    return Id.create({ type: "room", id });
  }
}
