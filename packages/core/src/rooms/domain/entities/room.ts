import type { ValidationError } from "../../../shared/validation/validation-error";
import { InconsistentCapacityForTypeError } from "../errors/invalid-room.error";
import type { Capacity } from "../value-objects/capacity";
import type { Price } from "../value-objects/price";
import type { RoomId } from "../value-objects/room-id";
import type { RoomNumber } from "../value-objects/room-number";
import type { RoomType } from "../value-objects/room-type";

export interface RoomProps {
  id: RoomId;
  number: RoomNumber;
  type: RoomType;
  price: Price;
  capacity: Capacity;
}

const ROOM_TYPE_MAX_CAPACITY: Record<string, number> = {
  single: 2,
  double: 4,
  suite: 4,
  triple: 3,
  quad: 4,
  family: 5,
};

export class Room {
  private constructor(
    public readonly id: RoomId,
    public readonly number: RoomNumber,
    public readonly type: RoomType,
    public readonly price: Price,
    public readonly capacity: Capacity,
  ) {}

  static create(props: RoomProps): Room | ValidationError[] {
    const errors: ValidationError[] = [];

    const allowedMax = ROOM_TYPE_MAX_CAPACITY[props.type.value];
    if (allowedMax && props.capacity.value > allowedMax) {
      errors.push(new InconsistentCapacityForTypeError(props.type.value, props.capacity.value));
    }

    if (errors.length > 0) return errors;

    return new Room(props.id, props.number, props.type, props.price, props.capacity);
  }

  equals(other: Room): boolean {
    return this.id.equals(other.id);
  }

  toString(): string {
    return `Room ${this.number.value} (${this.type.value}) - Price: ${this.price.value} - Capacity: ${this.capacity.value}`;
  }
}
