import { Either } from "../../../_shared/domain/either";
import { ValueObject } from "../../../_shared/domain/value-object";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import { InvalidRoomStatusError } from "../errors/invalid-room-status.error";

export enum RoomStatusValue {
  AVAILABLE = "available",
  OCCUPIED = "occupied",
  MAINTENANCE = "maintenance",
}

export class RoomStatus extends ValueObject<RoomStatusValue> {
  private static readonly VALID_STATUSES: string[] = Object.values(RoomStatusValue);

  private constructor(value: RoomStatusValue) {
    super(value);
    this.freeze();
  }

  static create(status: string): Either<ValidationError, RoomStatus> {
    if (status === undefined || status === null || status.trim() === "") {
      return Either.left(new InvalidRoomStatusError());
    }

    if (!RoomStatus.isValidStatus(status)) {
      return Either.left(new InvalidRoomStatusError(status));
    }

    return Either.right(new RoomStatus(status as RoomStatusValue));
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

  isAvailable(): boolean {
    return this._value === RoomStatusValue.AVAILABLE;
  }

  isOccupied(): boolean {
    return this._value === RoomStatusValue.OCCUPIED;
  }

  isInMaintenance(): boolean {
    return this._value === RoomStatusValue.MAINTENANCE;
  }
}
