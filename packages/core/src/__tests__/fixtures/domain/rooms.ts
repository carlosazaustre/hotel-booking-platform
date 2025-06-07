import { Money, MoneyCurrencyValue } from "../../../_shared/value-objects/money";
import type { RoomProps } from "../../../rooms/domain/entities/room";
import { Room } from "../../../rooms/domain/entities/room";
import { Capacity } from "../../../rooms/domain/value-objects/capacity";
import { RoomId } from "../../../rooms/domain/value-objects/room-id";
import { RoomNumber } from "../../../rooms/domain/value-objects/room-number";
import { RoomStatus } from "../../../rooms/domain/value-objects/room-status";
import { RoomType } from "../../../rooms/domain/value-objects/room-type";
import {
  givenAnotherValidUuid,
  givenValidCapacityNumber,
  givenValidPrice,
  givenValidRoomNumberString,
  givenValidRoomTypeString,
  givenValidUuid,
} from "../common";

/**
 * Room value objects test builders
 */

export function givenValidRoomId(uuid?: string): RoomId {
  return RoomId.generate(uuid || givenValidUuid()).getOrThrow();
}
export function givenValidRoomIds(): RoomId[] {
  return Array(3)
    .fill(null)
    .map(() => givenValidRoomId());
}

export function givenAnotherRoomId(uuid?: string): RoomId {
  return RoomId.generate(uuid || givenAnotherValidUuid()).getOrThrow();
}

export function givenNewRoomId(): RoomId {
  return RoomId.generate().getOrThrow();
}

export function givenValidRoomNumber(number?: string): RoomNumber {
  return RoomNumber.create(number || givenValidRoomNumberString()).getOrThrow();
}

export function givenValidRoomType(type?: string): RoomType {
  return RoomType.create(type || givenValidRoomTypeString()).getOrThrow();
}

export function givenSingleRoomType(): RoomType {
  return RoomType.create("single").getOrThrow();
}

export function givenDoubleRoomType(): RoomType {
  return RoomType.create("double").getOrThrow();
}

export function givenSuiteRoomType(): RoomType {
  return RoomType.create("suite").getOrThrow();
}

export function givenValidRoomPrice(amount?: number): Money {
  return Money.create({ amount: amount || givenValidPrice(), currency: MoneyCurrencyValue.USD }).getOrThrow();
}

export function givenValidCapacity(capacity?: number): Capacity {
  return Capacity.create(capacity || givenValidCapacityNumber()).getOrThrow();
}

export function givenAvailableRoomStatus(): RoomStatus {
  return RoomStatus.available();
}

export function givenOccupiedRoomStatus(): RoomStatus {
  return RoomStatus.occupied();
}

export function givenMaintenanceRoomStatus(): RoomStatus {
  return RoomStatus.maintenance();
}

/**
 * Room entities test builders
 */

export interface RoomPropsOverrides {
  id?: RoomId;
  number?: RoomNumber;
  type?: RoomType;
  price?: Money;
  capacity?: Capacity;
  status?: RoomStatus;
}

export function givenValidRoomProps(overrides: RoomPropsOverrides = {}): RoomProps {
  return {
    id: overrides.id || givenValidRoomId(),
    number: overrides.number || givenValidRoomNumber(),
    type: overrides.type || givenValidRoomType(),
    price: overrides.price || givenValidRoomPrice(),
    capacity: overrides.capacity || givenValidCapacity(),
    status: overrides.status || givenAvailableRoomStatus(),
  };
}

export function givenSingleRoomProps(overrides: RoomPropsOverrides = {}): RoomProps {
  return givenValidRoomProps({
    type: givenSingleRoomType(),
    capacity: givenValidCapacity(1),
    price: givenValidRoomPrice(79.99),
    ...overrides,
  });
}

export function givenDoubleRoomProps(overrides: RoomPropsOverrides = {}): RoomProps {
  return givenValidRoomProps({
    type: givenDoubleRoomType(),
    capacity: givenValidCapacity(2),
    price: givenValidRoomPrice(199.99),
    ...overrides,
  });
}

export function givenSuiteRoomProps(overrides: RoomPropsOverrides = {}): RoomProps {
  return givenValidRoomProps({
    type: givenSuiteRoomType(),
    capacity: givenValidCapacity(4),
    price: givenValidRoomPrice(299.99),
    ...overrides,
  });
}

export function givenOccupiedRoomProps(overrides: RoomPropsOverrides = {}): RoomProps {
  return givenValidRoomProps({
    status: givenOccupiedRoomStatus(),
    ...overrides,
  });
}

export function givenMaintenanceRoomProps(overrides: RoomPropsOverrides = {}): RoomProps {
  return givenValidRoomProps({
    status: givenMaintenanceRoomStatus(),
    ...overrides,
  });
}

/**
 * Room entity builders
 */

export function givenValidRoom(overrides: RoomPropsOverrides = {}): Room {
  const props = givenValidRoomProps(overrides);
  return Room.create(props).getOrThrow();
}

export function givenAvailableRoom(overrides: RoomPropsOverrides = {}): Room {
  const props = givenValidRoomProps({
    status: givenAvailableRoomStatus(),
    ...overrides,
  });
  return Room.create(props).getOrThrow();
}

export function givenOccupiedRoom(overrides: RoomPropsOverrides = {}): Room {
  const props = givenOccupiedRoomProps(overrides);
  return Room.create(props).getOrThrow();
}

/**
 * Room event test data builders
 */

export interface RoomEventTestData {
  roomId: RoomId;
  roomNumber: RoomNumber;
}

export const givenRoomEventTestData = (): RoomEventTestData => ({
  roomId: givenValidRoomId(),
  roomNumber: givenValidRoomNumber(),
});
