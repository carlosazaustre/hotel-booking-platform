import { UserId } from "./user-id";

// Test builder helpers
function givenValidUserId() {
  return "123e4567-e89b-12d3-a456-426614174000";
}
function givenOtherValidUserId() {
  return "123e4567-e89b-12d3-a456-426614174001";
}

describe("UserId - Value Object", () => {
  it("should create a valid UserId", () => {
    // Given
    const validUuid = givenValidUserId();
    const result = UserId.generate(validUuid);
    // When
    expect(Array.isArray(result)).toBe(false);
    const userId = result as UserId;
    expect(userId.value).toBeDefined();
    expect(userId.value).toBe("123e4567-e89b-12d3-a456-426614174000");
  });

  it("should return an error for invalid UUID format", () => {
    // Given
    const invalidUuid = "invalid-uuid-format";
    const result = UserId.generate(invalidUuid);
    // When
    expect(Array.isArray(result)).toBe(true);
    const errors = result as Error[];
    expect(errors.length).toBe(1);
    expect(errors[0].message).toBe("Invalid user id format");
    expect(errors[0].name).toBe("InvalidIdError");
  });

  it("should generate a new UserId if no id is provided", () => {
    // Given
    const result = UserId.generate();
    // When
    expect(Array.isArray(result)).toBe(false);
    const userId = result as UserId;
    expect(userId.value).toBeDefined();
    expect(userId.value).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
  });

  it("should compare equality with another UserId instance", () => {
    // Given
    const userId1 = UserId.generate(givenValidUserId()) as UserId;
    const userId2 = UserId.generate(givenValidUserId()) as UserId;
    const userId3 = UserId.generate(givenOtherValidUserId()) as UserId;

    // When & Then
    expect(userId1.equals(userId2)).toBe(true);
    expect(userId1.equals(userId3)).toBe(false);
  });
});
