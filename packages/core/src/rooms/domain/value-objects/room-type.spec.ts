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
function givenValidRoomTypeUpperCase(): string {
  return "DOUBLE";
}

describe("RoomType - Value Object", () => {
  it("should create a valid room type", () => {
    // Given
    const validRoomType = givenValidRoomType();
    // When
    const result = RoomType.create(validRoomType);
    // Then
    expect(result.isRight()).toBe(true);
    const roomType = result.getOrThrow();
    expect(roomType).toBeInstanceOf(RoomType);
    expect(roomType.value).toBe("single");
  });

  it("should return an error for invalid room type", () => {
    // Given
    const invalidRoomType = givenInvalidRoomType();
    // When
    const result = RoomType.create(invalidRoomType);
    // Then
    expect(result.isLeft()).toBe(true);
    const error = result.getLeft();
    expect(error.name).toBe("InvalidRoomTypeError");
    expect(error.field).toBe("roomType");
    expect(error.message).toBe("Invalid room type");
  });

  it("should return an error for empty room type", () => {
    // Given
    const emptyRoomType = givenEmptyRoomType();
    // When
    const result = RoomType.create(emptyRoomType);
    // Then
    expect(result.isLeft()).toBe(true);
    const error = result.getLeft();
    expect(error.name).toBe("RoomTypeRequiredError");
    expect(error.field).toBe("roomType");
    expect(error.message).toBe("Room type is required");
  });

  it("should normalize room type to lowercase", () => {
    // Given
    const validUpperCaseRoomType = givenValidRoomTypeUpperCase();
    // When
    const result = RoomType.create(validUpperCaseRoomType);
    // Then
    expect(result.isRight()).toBe(true);
    const roomType = result.getOrThrow();
    expect(roomType).toBeInstanceOf(RoomType);
    expect(roomType.value).toBe("double");
  });

  it("should compare equality of room types", () => {
    // Given
    const result1 = RoomType.create(givenValidRoomType());
    const result2 = RoomType.create(givenValidRoomType());
    const result3 = RoomType.create("double");
    // When & Then
    expect(result1.isRight()).toBe(true);
    expect(result2.isRight()).toBe(true);
    expect(result3.isRight()).toBe(true);

    const roomType1 = result1.getOrThrow();
    const roomType2 = result2.getOrThrow();
    const roomType3 = result3.getOrThrow();

    expect(roomType1.equals(roomType2)).toBe(true);
    expect(roomType1.equals(roomType3)).toBe(false);
  });

  it("should accept all valid room types", () => {
    // Given
    const validTypes = ["single", "double", "suite", "triple", "quad", "family"];
    // When & Then
    for (const type of validTypes) {
      const result = RoomType.create(type);
      expect(result.isRight()).toBe(true);
      const roomType = result.getOrThrow();
      expect(roomType.value).toBe(type);
    }
  });

  it("should return string representation", () => {
    // Given
    const result = RoomType.create("suite");
    // When & Then
    expect(result.isRight()).toBe(true);
    const roomType = result.getOrThrow();
    expect(roomType.toString()).toBe("suite");
  });
});
