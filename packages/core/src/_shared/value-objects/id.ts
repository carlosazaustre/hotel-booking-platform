import { randomUUID } from "node:crypto";
import { Either } from "../domain/either";
import { ValueObject } from "../domain/value-object";
import { InvalidIdTypeError } from "../errors/invalid-id-type.error";
import { InvalidIdError } from "../errors/invalid-id.error";
import type { ValidationError } from "../validation/validation-error";

/**
 * Type definition for allowed ID types in the system.
 */
type IdType = "user" | "room" | "booking" | "payment";

const VALID_ID_REGEXP = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Properties required to create an Id instance.
 */
interface IdProps {
  /** The type of entity this ID represents */
  type: IdType;
  /** Optional existing ID string, generates new UUID if not provided */
  id?: string;
}

/**
 * Base class for all entity identifiers in the system.
 * 
 * Provides typed UUID generation and validation for different entity types.
 * All IDs are immutable and follow UUID v4 format.
 * 
 * @example
 * ```typescript
 * // Generate new ID
 * const userId = Id.create({ type: "user" });
 * if (userId.isRight()) {
 *   console.log(userId.getRight().value); // Generated UUID
 * }
 * 
 * // Validate existing ID  
 * const existingId = Id.create({ 
 *   type: "user", 
 *   id: "550e8400-e29b-41d4-a716-446655440000" 
 * });
 * ```
 */
export class Id extends ValueObject<string> {
  /** The type of entity this ID represents */
  public readonly type: IdType;

  protected constructor(type: IdType, value: string) {
    super(value);
    this.type = type;
    this.freeze(); // Freeze the instance to prevent further modifications
  }

  /**
   * Creates a new Id instance with validation.
   * 
   * @param props - Object containing type and optional id
   * @returns Either a ValidationError or a valid Id instance
   * 
   * @example
   * ```typescript
   * // Generate new ID
   * const newId = Id.create({ type: "user" });
   * 
   * // Validate existing ID
   * const existingId = Id.create({ 
   *   type: "booking", 
   *   id: "550e8400-e29b-41d4-a716-446655440000" 
   * });
   * ```
   */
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

  /**
   * Returns the string representation of the ID.
   * 
   * @returns The UUID string value
   */
  toString(): string {
    return this._value;
  }
}
