import { Id, type UserId, type RoomId } from "./id";
import { ValidationError } from "../validation/validation-error";

// Test Builder Helpers
function givenValidUuid(): string {
  return "123e4567-e89b-12d3-a456-426614174000"; // Example UUID
}
function givenAnotherValidUuid(): string {
  return "123e4567-e89b-12d3-a456-426614174001"; // Another example UUID
}
function givenInvalidUuid(): string {
  return "invalid-uuid-format"; // Invalid UUID format
}

describe("Id<T> - Value Object", () => {
  it("Should create a UserId with a valid UUID", () => {
    // Given
    const validUuid = givenValidUuid();
    // When
    const userId = Id.create("user", validUuid);
    // Then
    expect(Array.isArray(userId)).toBe(false);
    if (!Array.isArray(userId)) {
      expect(userId).toBeInstanceOf(Id);
      expect(userId.type).toBe("user");
      expect(userId.value).toBe(validUuid);
    }
  });

  it("Should not be equals if types are different", () => {
    // Given
    const sameUuid = givenValidUuid();
    const userResult = Id.create("user", sameUuid);
    const roomResult = Id.create("room", sameUuid);
    // When & Then
    expect(Array.isArray(userResult)).toBe(false);
    expect(Array.isArray(roomResult)).toBe(false);

    const userId = userResult as UserId;
    const roomId = roomResult as RoomId;

    expect(userId.equals(roomId)).toBe(false);
    expect(roomId.equals(userId)).toBe(false);
  });

  it("Should create a valid UserId if called without parameters", () => {
    // Given & When
    const result = Id.create("user");
    // Then
    expect(Array.isArray(result)).toBe(false);
    const userId = result as UserId;
    expect(userId).toBeInstanceOf(Id);
    expect(userId.type).toBe("user");
    expect(userId.value).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
  });

  it("Should be equal when comparing UserIds with the same UUID", () => {
    // Given
    const sameUuid = givenValidUuid();
    const result1 = Id.create("user", sameUuid) as UserId;
    const result2 = Id.create("user", sameUuid) as UserId;
    // When & Then
    expect(Array.isArray(result1)).toBe(false);
    expect(Array.isArray(result2)).toBe(false);

    const userId1 = result1;
    const userId2 = result2;
    expect(userId1.equals(userId2)).toBe(true);
    expect(userId2.equals(userId1)).toBe(true);
  });

  it("Should not be equal when comparing UserIds with different UUIDs", () => {
    // Given & When
    const result1 = Id.create("user", givenValidUuid());
    const result2 = Id.create("user", givenAnotherValidUuid());
    // Then
    expect(Array.isArray(result1)).toBe(false);
    expect(Array.isArray(result2)).toBe(false);
    const userId1 = result1 as UserId;
    const userId2 = result2 as UserId;
    expect(userId1.equals(userId2)).toBe(false);
    expect(userId2.equals(userId1)).toBe(false);
  });

  it("Should return a ValidationError if the UUID is invalid", () => {
    // Given
    const invalidUuid = givenInvalidUuid();
    // When
    const result = Id.create("user", invalidUuid);
    // Then
    expect(Array.isArray(result)).toBe(true);
    const errors = result as ValidationError[];
    expect(errors[0]).toBeInstanceOf(ValidationError);
    expect(errors[0].field).toBe("id");
    expect(errors[0].message).toBe("Invalid user id format");
    expect(errors[0].code).toBe("invalid_user_id");
  });

  it("Should return the value of the UserId as String", () => {
    // Given
    const validId = givenValidUuid();
    const result = Id.create("user", validId);
    // When & Then
    expect(Array.isArray(result)).toBe(false);
    const userId = result as UserId;
    expect(userId).toBeInstanceOf(Id);
    expect(userId.toString()).toBe(validId);
  });
});
