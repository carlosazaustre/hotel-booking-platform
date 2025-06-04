import { Either } from "../../../_shared/domain/either";
import { ValueObject } from "../../../_shared/domain/value-object";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import { InvalidRoomStatusError } from "../errors/invalid-room-status.error";

/**
 * Enum representing the possible status values for a hotel room.
 */
export enum RoomStatusValue {
  AVAILABLE = "available",
  OCCUPIED = "occupied",
  MAINTENANCE = "maintenance",
}

/**
 * Represents the status of a hotel room as a value object.
 * 
 * Valid statuses: available, occupied, maintenance.
 * Provides convenience methods for status checking and factory methods for common statuses.
 * 
 * @example
 * ```typescript
 * const status = RoomStatus.available();
 * console.log(status.isAvailable()); // true
 * 
 * const customStatus = RoomStatus.create("occupied");
 * if (customStatus.isRight()) {
 *   console.log(customStatus.getRight().isOccupied()); // true
 * }
 * ```
 */
export class RoomStatus extends ValueObject<RoomStatusValue> {
  private static readonly VALID_STATUSES: string[] = Object.values(RoomStatusValue);

  private constructor(value: RoomStatusValue) {
    super(value);
    this.freeze();
  }

  /**
   * Creates a new RoomStatus instance with validation.
   * 
   * @param status - The room status as a string
   * @returns Either a ValidationError or a valid RoomStatus instance
   * 
   * @example
   * ```typescript
   * const status = RoomStatus.create("available");
   * if (status.isRight()) {
   *   console.log('Valid status:', status.getRight().value);
   * }
   * ```
   */
  static create(status: string): Either<ValidationError, RoomStatus> {
    if (status === undefined || status === null || status.trim() === "") {
      return Either.left(new InvalidRoomStatusError());
    }

    if (!RoomStatus.isValidStatus(status)) {
      return Either.left(new InvalidRoomStatusError(status));
    }

    return Either.right(new RoomStatus(status as RoomStatusValue));
  }

  /**
   * Factory method to create an available room status.
   * 
   * @returns A RoomStatus instance with AVAILABLE status
   */
  static available(): RoomStatus {
    return new RoomStatus(RoomStatusValue.AVAILABLE);
  }

  /**
   * Factory method to create an occupied room status.
   * 
   * @returns A RoomStatus instance with OCCUPIED status
   */
  static occupied(): RoomStatus {
    return new RoomStatus(RoomStatusValue.OCCUPIED);
  }

  /**
   * Factory method to create a maintenance room status.
   * 
   * @returns A RoomStatus instance with MAINTENANCE status
   */
  static maintenance(): RoomStatus {
    return new RoomStatus(RoomStatusValue.MAINTENANCE);
  }

  private static isValidStatus(value: string): boolean {
    return RoomStatus.VALID_STATUSES.includes(value as RoomStatusValue);
  }

  /**
   * Checks if the room status is available.
   * 
   * @returns True if the room is available for booking
   */
  isAvailable(): boolean {
    return this._value === RoomStatusValue.AVAILABLE;
  }

  /**
   * Checks if the room status is occupied.
   * 
   * @returns True if the room is currently occupied by guests
   */
  isOccupied(): boolean {
    return this._value === RoomStatusValue.OCCUPIED;
  }

  /**
   * Checks if the room status is in maintenance.
   * 
   * @returns True if the room is under maintenance and unavailable
   */
  isInMaintenance(): boolean {
    return this._value === RoomStatusValue.MAINTENANCE;
  }
}
