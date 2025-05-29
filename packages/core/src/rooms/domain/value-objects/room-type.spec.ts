import { InvalidRoomTypeError, RoomTypeRequiredError } from "../errors/invalid-room-type.error";
import { RoomType } from "./room-type";

// Test Data Builders
function givenValidRoomType(): string {
  return "single";
}
function givenInvalidRoomType(): string {
  return "invalidType";
}
function givenEmptyRoomType(): string {
  return "";
}
function givenValidROomTypeUpperCase(): string {
  return "DOUBLE";
}

describe("RoomType - Value Object", () => {
  it("should create a valid room type", () => {
    // Given
    const validRoomType = givenValidRoomType();
    // When
    const result = RoomType.create(validRoomType);
    // Then
    expect(Array.isArray(result)).toBe(false);
    const roomType = result as RoomType;
    expect(roomType).toBeInstanceOf(RoomType);
    expect(roomType.value).toBeDefined();
    expect(roomType.value).toBe("single");
  });

  it("should return an error for invalid room type", () => {
    // Given
    const invalidRoomType = givenInvalidRoomType();
    // When
    const result = RoomType.create(invalidRoomType);
    // Then
    expect(result).toEqual([new InvalidRoomTypeError()]);
  });

  it("should return an error for empty room type", () => {
    // Given
    const emptyRoomType = givenEmptyRoomType();
    // When
    const result = RoomType.create(emptyRoomType);
    // Then
    expect(result).toEqual([new RoomTypeRequiredError()]);
  });

  it("should normalize room type to lowercase", () => {
    // Given
    const validUpperCaseRoomType = givenValidROomTypeUpperCase();
    // When
    const result = RoomType.create(validUpperCaseRoomType);
    // Then
    expect(Array.isArray(result)).toBe(false);
    const roomType = result as RoomType;
    expect(roomType).toBeInstanceOf(RoomType);
    expect(roomType.value).toBe("double");
  });

  it("should compare equality of room types", () => {
    // Given & When
    const roomType1 = RoomType.create(givenValidRoomType()) as RoomType;
    const roomType2 = RoomType.create(givenValidRoomType()) as RoomType;
    const roomType3 = RoomType.create("double") as RoomType;
    // Then
    expect(roomType1.equals(roomType2)).toBe(true);
    expect(roomType1.equals(roomType3)).toBe(false);
  });
});
