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
    const result = RoomId.generate(validUuid);
    // When
    expect(Array.isArray(result)).toBe(false);
    const roomId = result as RoomId;
    expect(roomId.value).toBeDefined();
    expect(roomId.value).toBe("123e4567-e89b-12d3-a456-426614174000");
  });

  it("should return an error for invalid UUID format", () => {
    // Given
    const invalidUuid = "invalid-uuid-format";
    const result = RoomId.generate(invalidUuid);
    // When
    expect(Array.isArray(result)).toBe(true);
    const errors = result as Error[];
    expect(errors.length).toBe(1);
    expect(errors[0].message).toBe("Invalid room id format");
    expect(errors[0].name).toBe("InvalidIdError");
  });

  it("should generate a new RoomId if no id is provided", () => {
    // Given
    const result = RoomId.generate();
    // When
    expect(Array.isArray(result)).toBe(false);
    const roomId = result as RoomId;
    expect(roomId.value).toBeDefined();
    expect(roomId.value).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
  });

  it("should compare equality with another RoomId instance", () => {
    // Given
    const roomId1 = RoomId.generate(givenValidRoomId()) as RoomId;
    const roomId2 = RoomId.generate(givenValidRoomId()) as RoomId;
    const roomId3 = RoomId.generate(givenOtherValidRoomId()) as RoomId;

    // When & Then
    expect(roomId1.equals(roomId2)).toBe(true);
    expect(roomId1.equals(roomId3)).toBe(false);
  });
});
