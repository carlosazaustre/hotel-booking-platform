import type { ValidationError } from "../validation/validation-error";
import type { Either } from "./either";

/**
 * Base class for all Value Objects in the domain.
 * Provides common functionality for immutability, equality, and string representation.
 *
 * @template T The type of the internal value
 */
export abstract class ValueObject<T> {
  protected constructor(protected readonly _value: T) {}

  /**
   * Freeze the Value Object instance to make it immutable.
   * Must be called by subclasses after completing their construction.
   */
  protected freeze(): void {
    Object.freeze(this);
  }

  /**
   * Get the internal value of the Value Object
   */
  get value(): T {
    return this._value;
  }

  /**
   * Compare equality with another Value Object
   * By default, compares by value using strict equality
   * Override this method for custom equality logic
   */
  equals(other: ValueObject<T>): boolean {
    if (!other || !(other instanceof this.constructor)) {
      return false;
    }
    return this._value === other._value;
  }

  /**
   * String representation of the Value Object
   * By default, returns the string representation of the internal value
   * Override this method for custom string representation
   */
  toString(): string {
    return String(this._value);
  }

  /**
   * Factory method that must be implemented by subclasses
   * Should validate input and return either a Value Object instance or validation errors
   */
  // biome-ignore lint/suspicious/noExplicitAny: <Could be any type because this is a base class>
  static create(...args: any[]): Either<ValidationError, ValueObject<any>> {
    throw new Error("Create method must be implemented by subclasses");
  }
}
