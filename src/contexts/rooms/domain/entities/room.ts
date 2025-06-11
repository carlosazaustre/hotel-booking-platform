import { AggregateRoot } from "@/shared/domain/aggregate-root";
import { Either } from "@/shared/domain/either";
import { Money, type MoneyCurrencyValue } from "@/shared/domain/value-objects/money";
import type { ValidationError } from "@/shared/validation/validation-error";
import { InconsistentCapacityForTypeError } from "../errors/invalid-room.error";
import { RoomCreatedEvent } from "../events/room-created.event";
import { RoomMarkedForMaintenanceEvent } from "../events/room-marked-for-maintenance.event";
import { RoomStatusChangedEvent } from "../events/room-status-changed.event";
import { Capacity } from "../value-objects/capacity";
import { RoomId } from "../value-objects/room-id";
import { RoomNumber } from "../value-objects/room-number";
import { RoomStatus, RoomStatusValue } from "../value-objects/room-status";
import { RoomType, type RoomTypeValue } from "../value-objects/room-type";

/**
 * Room entity representing a hotel room.
 * Rules:
 * 1. A room must have a valid type and capacity.
 * 2. A room's capacity must not exceed the maximum allowed for its type.
 * 3. A room can have a status (e.g., available, occupied, maintenance).
 * 4. A room can be marked as occupied, available, or for maintenance.
 * 5. A room can be created with a specific number, type, price, and capacity.
 * 6. A room can be marked for maintenance with an optional reason.
 * 7. A room's status can change, and events are emitted for status changes.
 */

export interface RoomProps {
  id?: string; // Optional for creation, will be generated if not provided
  number: string;
  type: string;
  priceAmount: number;
  priceCurrency: string;
  capacity: number;
  status?: string;
}

const ROOM_TYPE_MAX_CAPACITY: Record<RoomTypeValue, number> = {
  single: 2,
  double: 4,
  suite: 4,
  triple: 3,
  quad: 4,
  family: 5,
};

export class Room extends AggregateRoot {
  private constructor(
    public readonly id: RoomId,
    public readonly number: RoomNumber,
    public readonly type: RoomType,
    public readonly price: Money,
    public readonly capacity: Capacity,
    private _status: RoomStatus,
  ) {
    super();
  }

  static create(props: RoomProps): Either<ValidationError, Room> {
    const errors: ValidationError[] = [];

    // Create Value Objects from primitives and collect validation errors
    const roomNumberResult = RoomNumber.create(props.number);
    if (roomNumberResult.isLeft()) {
      errors.push(roomNumberResult.getLeft());
    }

    const roomTypeResult = RoomType.create(props.type);
    if (roomTypeResult.isLeft()) {
      errors.push(roomTypeResult.getLeft());
    }

    const capacityResult = Capacity.create(props.capacity);
    if (capacityResult.isLeft()) {
      errors.push(capacityResult.getLeft());
    }

    const priceResult = Money.create({
      amount: props.priceAmount,
      currency: props.priceCurrency as MoneyCurrencyValue,
    });
    if (priceResult.isLeft()) {
      errors.push(priceResult.getLeft());
    }

    // Return early if there are any validation errors from Value Object creation
    if (errors.length > 0) {
      return Either.left(errors[0]); // Return first error for now, could be enhanced to return all errors
    }

    // Extract successful Value Objects
    const roomNumber = roomNumberResult.getRight();
    const roomType = roomTypeResult.getRight();
    const capacity = capacityResult.getRight();
    const price = priceResult.getRight();

    // Validates that room capacity doesn't exceed the maximum allowed for its type.
    const allowedMax = ROOM_TYPE_MAX_CAPACITY[roomType.value as RoomTypeValue];
    if (allowedMax !== undefined && capacity.value > allowedMax) {
      return Either.left(new InconsistentCapacityForTypeError(roomType.value, capacity.value));
    }

    // Create status Value Object or use default
    let status: RoomStatus;
    if (props.status) {
      const statusResult = RoomStatus.create(props.status);
      if (statusResult.isLeft()) {
        return Either.left(statusResult.getLeft());
      }
      status = statusResult.getRight();
    } else {
      status = RoomStatus.available();
    }

    // Generate ID if not provided
    let roomId: RoomId;
    if (props.id) {
      const idResult = RoomId.generate(props.id);
      if (idResult.isLeft()) {
        return Either.left(idResult.getLeft());
      }
      roomId = idResult.getRight();
    } else {
      roomId = RoomId.generate().getOrThrow();
    }

    const room = new Room(roomId, roomNumber, roomType, price, capacity, status);

    return Either.right(room);
  }

  get status(): RoomStatus {
    return this._status;
  }

  markAsOccupied(): void {
    if (this._status.isOccupied()) {
      return;
    }
    const previousStatus = this._status.value;
    this._status = RoomStatus.occupied();
    this.addDomainEvent(new RoomStatusChangedEvent(this.id, previousStatus, RoomStatusValue.OCCUPIED));
  }

  markAsAvailable(): void {
    if (this._status.isAvailable()) {
      return;
    }
    const previousStatus = this._status.value;
    this._status = RoomStatus.available();
    this.addDomainEvent(new RoomStatusChangedEvent(this.id, previousStatus, RoomStatusValue.AVAILABLE));
  }

  markForMaintenance(reason?: string): void {
    if (this._status.isInMaintenance()) {
      return;
    }
    const previousStatus = this._status.value;
    this._status = RoomStatus.maintenance();
    this.addDomainEvent(new RoomStatusChangedEvent(this.id, previousStatus, RoomStatusValue.MAINTENANCE));
    this.addDomainEvent(new RoomMarkedForMaintenanceEvent(this.id, reason));
  }

  isAvailable(): boolean {
    return this._status.isAvailable();
  }

  /**
   * Marks this room as created and emits a RoomCreatedEvent.
   * This should be called by application services after successful room creation.
   */
  markAsCreated(): void {
    this.addDomainEvent(
      new RoomCreatedEvent(this.id, this.number, this.type.value as RoomTypeValue, this.capacity.value),
    );
  }

  equals(other: Room): boolean {
    return this.id.equals(other.id);
  }

  toString(): string {
    return `Room ${this.number.value} (${this.type.value}) - Price: ${this.price.toString()} - Capacity: ${this.capacity.value} - Status: ${this._status.value}`;
  }
}
