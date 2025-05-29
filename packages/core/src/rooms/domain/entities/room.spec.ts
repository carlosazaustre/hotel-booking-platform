import { Capacity } from "../value-objects/capacity";
import { Price } from "../value-objects/price";
import { RoomId } from "../value-objects/room-id";
import { RoomNumber } from "../value-objects/room-number";
import { RoomType } from "../value-objects/room-type";
import { Room } from "./room";

// Test data builders
function givenValidRoomId(): RoomId {
  const result = RoomId.generate("123e4567-e89b-12d3-a456-426614174000");
  if (Array.isArray(result)) {
    throw new Error(`Failed to create RoomId: ${result[0].message}`);
  }
  return result;
}

function givenValidRoomNumber(): RoomNumber {
  const result = RoomNumber.create("101A");
  if (Array.isArray(result)) {
    throw new Error(`Failed to create RoomNumber: ${result[0].message}`);
  }
  return result;
}

function givenValidCapacity(value = 2): Capacity {
  const result = Capacity.create(value);
  if (Array.isArray(result)) {
    throw new Error(`Failed to create Capacity: ${result[0].message}`);
  }
  return result;
}

function givenValidRoomType(type = "double"): RoomType {
  const result = RoomType.create(type);
  if (Array.isArray(result)) {
    throw new Error(`Failed to create RoomType: ${result[0].message}`);
  }
  return result;
}

function givenValidPrice(): Price {
  const result = Price.create(75.5);
  if (Array.isArray(result)) {
    throw new Error(`Failed to create Price: ${result[0].message}`);
  }
  return result;
}

// biome-ignore lint/suspicious/noExplicitAny: <It is a test>
function givenValidRoomProps(overrides: Partial<any> = {}) {
  return {
    id: givenValidRoomId(),
    number: givenValidRoomNumber(),
    type: givenValidRoomType(),
    price: givenValidPrice(),
    capacity: givenValidCapacity(), // Por defecto 2, que es válido para "double"
    ...overrides,
  };
}

function givenInvalidCapacityRoomProps() {
  // single type but capacity is 4 (max for single is 2)
  return givenValidRoomProps({
    type: givenValidRoomType("single"),
    capacity: givenValidCapacity(4),
  });
}

describe("Room Entity", () => {
  it("should create a valid room", () => {
    // Given
    const props = givenValidRoomProps();
    // When
    const result = Room.create(props);
    // Then
    expect(Array.isArray(result)).toBe(false);
    const room = result as Room;
    expect(room.id.equals(props.id)).toBe(true);
    expect(room.number.equals(props.number)).toBe(true);
    expect(room.type.equals(props.type)).toBe(true);
    expect(room.price.equals(props.price)).toBe(true);
    expect(room.capacity.equals(props.capacity)).toBe(true);
    expect(room.toString()).toBe(
      `Room ${props.number.value} (${props.type.value}) - Price: ${props.price.value} - Capacity: ${props.capacity.value}`,
    );
  });

  it("should throw an error if capacity is invalid for the room type", () => {
    // Given
    const props = givenInvalidCapacityRoomProps();
    // When
    const result = Room.create(props);
    // Then
    expect(Array.isArray(result)).toBe(true);
    if (Array.isArray(result)) {
      expect(result[0].field).toBe("capacity");
      expect(result[0].message).toBe("Capacity 4 is inconsistent with room type single");
      expect(result[0].code).toBe("inconsistent_capacity");
    }
  });

  it("should check equality based on id", () => {
    // Given
    const props1 = givenValidRoomProps();
    const props2 = givenValidRoomProps({
      id: props1.id,
      number: givenValidRoomNumber(), // Diferente número pero mismo ID
    });
    // When
    const roomOrError1 = Room.create(props1);
    const roomOrError2 = Room.create(props2);
    expect(Array.isArray(roomOrError1)).toBe(false);
    expect(Array.isArray(roomOrError2)).toBe(false);
    const room1 = roomOrError1 as Room;
    const room2 = roomOrError2 as Room;

    // When
    const areEqual = room1.equals(room2);

    // Then
    expect(areEqual).toBe(true);
  });
});
