import { Id } from "./id";
import { ValidationError } from "../validation/validation-error";
import type { InvalidIdError } from "../errors/invalid-id.error";
import type { InvalidIdTypeError } from "../errors/invalid-id-type.error";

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

describe("Id - Value Object", () => {
  it("Should create a Id with a valid UUID", () => {
    // Given
    const validUuid = givenValidUuid();
    // When
    const userId = Id.create({ type: "user", id: validUuid });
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
    const userResult = Id.create({ type: "user", id: sameUuid });
    const roomResult = Id.create({ type: "room", id: sameUuid });
    // When & Then
    expect(Array.isArray(userResult)).toBe(false);
    expect(Array.isArray(roomResult)).toBe(false);

    const userId = userResult as Id;
    const roomId = roomResult as Id;

    expect(userId.equals(roomId)).toBe(false);
    expect(roomId.equals(userId)).toBe(false);
  });

  it("Should create a valid Id if called without parameters", () => {
    // Given & When
    const result = Id.create({ type: "user" });
    // Then
    expect(Array.isArray(result)).toBe(false);
    const userId = result as Id;
    expect(userId).toBeInstanceOf(Id);
    expect(userId.type).toBe("user");
    expect(userId.value).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
  });

  it("Should be equal when comparing Ids with the same UUID", () => {
    // Given
    const sameUuid = givenValidUuid();
    const result1 = Id.create({ type: "user", id: sameUuid });
    const result2 = Id.create({ type: "user", id: sameUuid });
    // When & Then
    expect(Array.isArray(result1)).toBe(false);
    expect(Array.isArray(result2)).toBe(false);

    const userId1 = result1 as Id;
    const userId2 = result2 as Id;
    expect(userId1.equals(userId2)).toBe(true);
    expect(userId2.equals(userId1)).toBe(true);
  });

  it("Should not be equal when comparing Ids with different UUIDs and same type", () => {
    // Given & When
    const result1 = Id.create({ type: "user", id: givenValidUuid() });
    const result2 = Id.create({ type: "user", id: givenAnotherValidUuid() });
    // Then
    expect(Array.isArray(result1)).toBe(false);
    expect(Array.isArray(result2)).toBe(false);
    const userId1 = result1 as Id;
    const userId2 = result2 as Id;
    expect(userId1.equals(userId2)).toBe(false);
    expect(userId2.equals(userId1)).toBe(false);
  });

  it("Should return a ValidationError if the UUID is invalid", () => {
    // Given
    const invalidUuid = givenInvalidUuid();
    // When
    const result = Id.create({ type: "user", id: invalidUuid });
    // Then
    expect(Array.isArray(result)).toBe(true);
    const errors = result as InvalidIdError[];
    expect(errors[0].field).toBe("id");
    expect(errors[0].message).toBe("Invalid user id format");
    expect(errors[0].code).toBe("invalid_user_id");
  });

  it("Should not be created if the type is not valid", () => {
    // Given
    const validId = givenValidUuid();
    // When
    // biome-ignore lint/suspicious/noExplicitAny: <It to test invalid type>
    const result = Id.create({ type: "novalid" as any, id: validId });
    // Then
    expect(Array.isArray(result)).toBe(true);
    const errors = result as InvalidIdTypeError[];
    expect(errors[0].field).toBe("id_type");
    expect(errors[0].message).toBe("Invalid id type: novalid");
    expect(errors[0].code).toBe("invalid_id_novalid");
  });

  it("Should return the value of the Id as String", () => {
    // Given
    const validId = givenValidUuid();
    const result = Id.create({ type: "user", id: validId });
    // When & Then
    expect(Array.isArray(result)).toBe(false);
    const userId = result;
    expect(userId).toBeInstanceOf(Id);
    expect(userId.toString()).toBe(validId);
  });
});
