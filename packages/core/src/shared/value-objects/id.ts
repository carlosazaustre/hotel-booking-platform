import { randomUUID } from "node:crypto";
import { InvalidIdError } from "../errors/invalid-id.error";
import type { ValidationError } from "../validation/validation-error";

// Helpers to semantic type Ids
export type UserId = Id<"user">;
export type RoomId = Id<"room">;
export type BookingId = Id<"booking">;
export type PaymentId = Id<"payment">;

export class Id<T extends string> {
  private constructor(
    private readonly _value: string,
    public readonly type: T,
  ) {}

  static create<T extends string>(type: T, id?: string): Id<T> | ValidationError[] {
    if (!id) return new Id<T>(randomUUID(), type);

    const uuidV4Regex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidV4Regex.test(id)) {
      return [new InvalidIdError(type)];
    }

    return new Id<T>(id, type);
  }

  get value(): string {
    return this._value;
  }

  /**
   * Compares equality with another Id instance.
   * Returns true only if both value and type match.
   * @param other Any Id instance to compare with
   */
  equals(other: Id<string>): boolean {
    if (!(other instanceof Id)) {
      return false;
    }
    return this._value === other.value && this.type === other.type;
  }

  toString(): string {
    return this._value;
  }
}
