import { randomUUID } from "node:crypto";
import type { ValidationError } from "../validation/validation-error";
import { InvalidIdError } from "../errors/invalid-id.error";
import { InvalidIdTypeError } from "../errors/invalid-id-type.error";

type IdType = "user" | "room" | "booking" | "payment";

interface IdProps {
  type: IdType;
  id?: string;
}

export class Id {
  protected constructor(
    public readonly _type: IdType,
    private readonly _value: string,
  ) {}

  static create({ type, id }: IdProps): Id | ValidationError[] {
    const errors: ValidationError[] = [];
    if (!type || !["user", "room", "booking", "payment"].includes(type)) {
      errors.push(new InvalidIdTypeError(type));
      return errors;
    }

    if (!id) return new Id(type, randomUUID());

    const uuidV4Regex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidV4Regex.test(id)) {
      return [new InvalidIdError(type)];
    }

    return new Id(type, id);
  }

  get value(): string {
    return this._value;
  }

  get type(): IdType {
    return this._type;
  }

  /**
   * Compares equality with another Id instance.
   * Returns true only if both value and type match.
   * @param other Any Id instance to compare with
   */
  equals(other: Id): boolean {
    if (!(other instanceof Id)) {
      return false;
    }
    return this._value === other.value && this._type === other.type;
  }

  toString(): string {
    return this._value;
  }
}
