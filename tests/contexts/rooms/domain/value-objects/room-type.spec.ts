import {
  givenEmptyString,
  givenInvalidRoomTypeString,
  givenValidRoomTypeString,
  givenValidRoomTypeUpperCaseString,
} from "@/test/fixtures";
import { RoomType } from "@/rooms/domain/value-objects/room-type";

describe("RoomType - Value Object", () => {
  it("should create a valid room type", () => {
    // Given
    const validRoomType = givenValidRoomTypeString();
    // When
    const result = RoomType.create(validRoomType);
    // Then
    expect(result.isRight()).toBe(true);
    const roomType = result.getOrThrow();
    expect(roomType).toBeInstanceOf(RoomType);
    expect(roomType.value).toBe("double");
  });

  it("should return an error for invalid room type", () => {
    // Given
    const invalidRoomType = givenInvalidRoomTypeString();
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
    const emptyRoomType = givenEmptyString();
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
    const validUpperCaseRoomType = givenValidRoomTypeUpperCaseString();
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
    const roomType1 = RoomType.create(givenValidRoomTypeString()).getOrThrow();
    const roomType2 = RoomType.create(givenValidRoomTypeString()).getOrThrow();
    const roomType3 = RoomType.create("suite").getOrThrow();
    // When & Then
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
