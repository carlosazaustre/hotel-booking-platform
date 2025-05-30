import { RoomId } from "./room-id";

// Test builder helpers
function givenValidRoomId() {
  return "123e4567-e89b-12d3-a456-426614174000";
}
function givenOtherValidRoomId() {
  return "123e4567-e89b-12d3-a456-426614174001";
}

describe("RoomId - Value Object", () => {
  it("should create a valid RoomId", () => {
    // Given
    const validUuid = givenValidRoomId();
    // When
    const result = RoomId.generate(validUuid);
    // Then
    expect(result.isRight()).toBe(true);
    const roomId = result.getOrThrow();
    expect(roomId.value).toBeDefined();
    expect(roomId.value).toBe("123e4567-e89b-12d3-a456-426614174000");
  });

  it("should return an error for invalid UUID format", () => {
    // Given
    const invalidUuid = "invalid-uuid-format";
    // When
    const result = RoomId.generate(invalidUuid);
    // Then
    expect(result.isLeft()).toBe(true);
    const error = result.getLeft();
    expect(error.message).toBe("Invalid room id format");
    expect(error.name).toBe("InvalidIdError");
  });

  it("should generate a new RoomId if no id is provided", () => {
    // Given & When
    const result = RoomId.generate();
    // Then
    expect(result.isRight()).toBe(true);
    const roomId = result.getOrThrow();
    expect(roomId.value).toBeDefined();
    expect(roomId.value).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
  });

  it("should compare equality with another RoomId instance", () => {
    // Given
    const result1 = RoomId.generate(givenValidRoomId());
    const result2 = RoomId.generate(givenValidRoomId());
    const result3 = RoomId.generate(givenOtherValidRoomId());
    // When & Then
    expect(result1.isRight()).toBe(true);
    expect(result2.isRight()).toBe(true);
    expect(result3.isRight()).toBe(true);

    const roomId1 = result1.getOrThrow();
    const roomId2 = result2.getOrThrow();
    const roomId3 = result3.getOrThrow();

    expect(roomId1.equals(roomId2)).toBe(true);
    expect(roomId1.equals(roomId3)).toBe(false);
  });
});
