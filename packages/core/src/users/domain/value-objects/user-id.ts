import { Id } from "../../../shared/value-objects/id";
import type { InvalidIdError } from "../../../shared/errors/invalid-id.error";

export class UserId extends Id {
  private constructor(_value: string) {
    super("user", _value);
  }

  static generate(id?: string): UserId | InvalidIdError[] {
    return Id.create({ type: "user", id });
  }
}
