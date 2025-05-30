import { randomUUID } from "node:crypto";
import { Either } from "../domain/either";
import { ValueObject } from "../domain/value-object";
import { InvalidIdTypeError } from "../errors/invalid-id-type.error";
import { InvalidIdError } from "../errors/invalid-id.error";
import type { ValidationError } from "../validation/validation-error";

type IdType = "user" | "room" | "booking" | "payment";

const VALID_ID_REGEXP = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface IdProps {
  type: IdType;
  id?: string;
}

export class Id extends ValueObject<string> {
  public readonly type: IdType;

  protected constructor(type: IdType, value: string) {
    super(value);
    this.type = type;
    this.freeze(); // Freeze the instance to prevent further modifications
  }

  static create({ type, id }: IdProps): Either<ValidationError, Id> {
    if (!type || !["user", "room", "booking", "payment"].includes(type)) {
      return Either.left(new InvalidIdTypeError(type));
    }

    if (!id) {
      return Either.right(new Id(type, randomUUID()));
    }

    if (!VALID_ID_REGEXP.test(id)) {
      return Either.left(new InvalidIdError(type));
    }

    return Either.right(new Id(type, id));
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
    return this._value === other._value && this.type === other.type;
  }

  toString(): string {
    return this._value;
  }
}
