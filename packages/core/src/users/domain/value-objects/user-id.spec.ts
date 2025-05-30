import { UserId } from "./user-id";

// Test builder helpers
function givenValidUserId() {
  return "123e4567-e89b-12d3-a456-426614174000";
}
function givenOtherValidUserId() {
  return "123e4567-e89b-12d3-a456-426614174001";
}
function givenInvalidUserId() {
  return "invalid-uuid-format";
}

describe("UserId - Value Object", () => {
  it("should create a valid UserId", () => {
    // Given
    const validUuid = givenValidUserId();
    // When
    const result = UserId.generate(validUuid);
    // Then
    expect(result.isRight()).toBe(true);
    const userId = result.getOrThrow();
    expect(userId.value).toBeDefined();
    expect(userId.value).toBe("123e4567-e89b-12d3-a456-426614174000");
  });

  it("should return an error for invalid UUID format", () => {
    // Given
    const invalidUuid = givenInvalidUserId();
    // When
    const result = UserId.generate(invalidUuid);
    // Then
    expect(result.isLeft()).toBe(true);
    const error = result.getLeft();
    expect(error.message).toBe("Invalid user id format");
    expect(error.name).toBe("InvalidIdError");
  });

  it("should generate a new UserId if no id is provided", () => {
    // Given & When
    const result = UserId.generate();
    // Then
    expect(result.isRight()).toBe(true);
    const userId = result.getOrThrow();
    expect(userId.value).toBeDefined();
    expect(userId.value).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
  });

  it("should compare equality with another UserId instance", () => {
    // Given
    const userId1Result = UserId.generate(givenValidUserId());
    const userId2Result = UserId.generate(givenValidUserId());
    const userId3Result = UserId.generate(givenOtherValidUserId());

    expect(userId1Result.isRight()).toBe(true);
    expect(userId2Result.isRight()).toBe(true);
    expect(userId3Result.isRight()).toBe(true);

    const userId1 = userId1Result.getOrThrow();
    const userId2 = userId2Result.getOrThrow();
    const userId3 = userId3Result.getOrThrow();

    // When & Then
    expect(userId1.equals(userId2)).toBe(true);
    expect(userId1.equals(userId3)).toBe(false);
  });

  it("should return a string representation", () => {
    // Given
    const validUuid = givenValidUserId();
    const userIdResult = UserId.generate(validUuid);

    expect(userIdResult.isRight()).toBe(true);
    const userId = userIdResult.getOrThrow();
    // When
    const result = userId.toString();
    // Then
    expect(result).toBe(validUuid);
  });
});
