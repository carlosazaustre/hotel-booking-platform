import type { InvalidRoomNumberFormatError, RoomNumberRequiredError } from "../errors/invalid-room-number.error";
import { RoomNumber } from "./room-number";

function givenValidRoomNumber(): string {
  return "101A";
}
function givenInvalidRoomNumber(): string {
  return "##11--@@$";
}
function givenEmptyRoomNumber(): string {
  return "";
}

describe("RoomNumber - Value Object", () => {
  it("should create a valid RoomNumber", () => {
    // Given
    const validRoomNumber = givenValidRoomNumber();
    // When
    const result = RoomNumber.create(validRoomNumber);
    // Then
    expect(result.isRight()).toBe(true);
    const roomNumber = result.getOrThrow();
    expect(roomNumber).toBeInstanceOf(RoomNumber);
    expect(roomNumber.value).toBe(validRoomNumber);
  });

  it("should return an error for invalid room number format", () => {
    // Given
    const invalidRoomNumber = givenInvalidRoomNumber();
    // When
    const result = RoomNumber.create(invalidRoomNumber);
    // Then
    expect(result.isLeft()).toBe(true);
    const error = result.getLeft();
    expect(error.message).toBe("Invalid room number format");
    expect(error.name).toBe("InvalidRoomNumberFormatError");
  });

  it("should return an error for empty room number", () => {
    // Given
    const emptyRoomNumber = givenEmptyRoomNumber();
    // When
    const result = RoomNumber.create(emptyRoomNumber);
    // Then
    expect(result.isLeft()).toBe(true);
    const error = result.getLeft();
    expect(error.message).toBe("Room number is required");
    expect(error.name).toBe("RoomNumberRequiredError");
  });

  it("should normalize the room number", () => {
    // Given
    const number = "  101a  ";
    // When
    const result = RoomNumber.create(number);
    // Then
    expect(result.isRight()).toBe(true);
    const roomNumber = result.getOrThrow();
    expect(roomNumber.value).toBe("101A");
  });

  it("should compare equality with another RoomNumber instance", () => {
    // Given
    const result1 = RoomNumber.create(givenValidRoomNumber());
    const result2 = RoomNumber.create(givenValidRoomNumber());
    const result3 = RoomNumber.create("202B");
    // When & Then
    expect(result1.isRight()).toBe(true);
    expect(result2.isRight()).toBe(true);
    expect(result3.isRight()).toBe(true);

    const roomNumber1 = result1.getOrThrow();
    const roomNumber2 = result2.getOrThrow();
    const roomNumber3 = result3.getOrThrow();

    expect(roomNumber1.equals(roomNumber2)).toBe(true);
    expect(roomNumber1.equals(roomNumber3)).toBe(false);
  });
});
