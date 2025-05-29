import type { ValidationError } from "../../../shared/validation/validation-error";
import { InvalidRoomStatusError } from "../errors/invalid-room-status.error";

export enum RoomStatusValue {
  AVAILABLE = "available",
  OCCUPIED = "occupied",
  MAINTENANCE = "maintenance",
}

export class RoomStatus {
  private static readonly VALID_STATUSES = Object.values(RoomStatusValue);

  private constructor(private readonly _value: RoomStatusValue) {}

  static create(status: string): RoomStatus | ValidationError[] {
    const errors: ValidationError[] = [];
    if (status === undefined || status === null || status.trim() === "") {
      errors.push(new InvalidRoomStatusError());
      return errors;
    }

    if (!RoomStatus.isValidStatus(status)) {
      errors.push(new InvalidRoomStatusError(status));
      return errors;
    }

    return new RoomStatus(status as RoomStatusValue);
  }

  static available(): RoomStatus {
    return new RoomStatus(RoomStatusValue.AVAILABLE);
  }

  static occupied(): RoomStatus {
    return new RoomStatus(RoomStatusValue.OCCUPIED);
  }

  static maintenance(): RoomStatus {
    return new RoomStatus(RoomStatusValue.MAINTENANCE);
  }

  private static isValidStatus(value: string): boolean {
    return RoomStatus.VALID_STATUSES.includes(value as RoomStatusValue);
  }

  get value(): RoomStatusValue {
    return this._value;
  }

  isAvailable(): boolean {
    return this.value === RoomStatusValue.AVAILABLE;
  }

  isOccupied(): boolean {
    return this.value === RoomStatusValue.OCCUPIED;
  }

  isInMaintenance(): boolean {
    return this.value === RoomStatusValue.MAINTENANCE;
  }

  equals(other: RoomStatus): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
