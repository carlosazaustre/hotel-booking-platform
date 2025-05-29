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
    const result = RoomNumber.create(validRoomNumber);
    // When
    expect(Array.isArray(result)).toBe(false);
    const roomNumber = result as RoomNumber;
    expect(roomNumber.value).toBeDefined();
    expect(roomNumber.value).toBe(validRoomNumber);
  });

  it("should return an error for invalid room number format", () => {
    // Given
    const invalidRoomNumber = givenInvalidRoomNumber();
    const result = RoomNumber.create(invalidRoomNumber);
    // When
    expect(Array.isArray(result)).toBe(true);
    const errors = result as InvalidRoomNumberFormatError[];
    expect(errors.length).toBe(1);
    expect(errors[0].message).toBe("Invalid room number format");
    expect(errors[0].name).toBe("InvalidRoomNumberFormatError");
  });

  it("should return an error for empty room number", () => {
    // Given
    const emptyRoomNumber = givenEmptyRoomNumber();
    const result = RoomNumber.create(emptyRoomNumber);
    // When
    expect(Array.isArray(result)).toBe(true);
    const errors = result as RoomNumberRequiredError[];
    expect(errors.length).toBe(1);
    expect(errors[0].message).toBe("Room number is required");
    expect(errors[0].name).toBe("RoomNumberRequiredError");
  });

  it("should normalize the room number", () => {
    // Given
    const number = "  101a  ";
    // When
    const result = RoomNumber.create(number);
    // Expect
    expect(Array.isArray(result)).toBe(false);
    const roomNumber = result as RoomNumber;
    expect(roomNumber.value).toBe("101A");
  });

  it("should compare equality with another RoomNumber instance", () => {
    // Given
    const roomNumber1 = RoomNumber.create(givenValidRoomNumber()) as RoomNumber;
    const roomNumber2 = RoomNumber.create(givenValidRoomNumber()) as RoomNumber;
    const roomNumber3 = RoomNumber.create("202B") as RoomNumber;

    // When & Then
    expect(roomNumber1.equals(roomNumber2)).toBe(true);
    expect(roomNumber1.equals(roomNumber3)).toBe(false);
  });
});
