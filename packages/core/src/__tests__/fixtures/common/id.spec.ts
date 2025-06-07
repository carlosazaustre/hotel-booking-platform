import { describe, expect, it } from "vitest";
import { Id } from "../../../_shared/value-objects/id";
import { givenAnotherId, givenNewId, givenValidId } from "./id";

describe("ID Test Fixtures", () => {
  describe("givenValidId", () => {
    it("should create a valid id with provided type", () => {
      // Given
      const type = "user";

      // When
      const id = givenValidId(type);

      // Then
      expect(id).toBeInstanceOf(Id);
      expect(id.value).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    });

    it("should create a valid id with custom uuid", () => {
      // Given
      const type = "room";
      const customUuid = "12345678-1234-1234-1234-123456789abc";

      // When
      const id = givenValidId(type, customUuid);

      // Then
      expect(id).toBeInstanceOf(Id);
      expect(id.value).toBe(customUuid);
    });

    it("should work with all id types", () => {
      // Given
      const types = ["user", "room", "booking", "payment"] as const;

      // When & Then
      for (const type of types) {
        const id = givenValidId(type);
        expect(id).toBeInstanceOf(Id);
        expect(id.value).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
      }
    });
  });

  describe("givenAnotherId", () => {
    it("should create another valid id with provided type", () => {
      // Given
      const type = "booking";

      // When
      const id = givenAnotherId(type);

      // Then
      expect(id).toBeInstanceOf(Id);
      expect(id.value).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    });

    it("should create ids with givenAnotherValidUuid", () => {
      // Given
      const type = "payment";

      // When
      const id = givenAnotherId(type);

      // Then
      expect(id.value).toBe("123e4567-e89b-12d3-a456-426614174001");
    });

    it("should create a valid id with custom uuid", () => {
      // Given
      const type = "user";
      const customUuid = "87654321-4321-4321-4321-abcdef987654";

      // When
      const id = givenAnotherId(type, customUuid);

      // Then
      expect(id).toBeInstanceOf(Id);
      expect(id.value).toBe(customUuid);
    });
  });

  describe("givenNewId", () => {
    it("should create a new id with provided type", () => {
      // Given
      const type = "room";

      // When
      const id = givenNewId(type);

      // Then
      expect(id).toBeInstanceOf(Id);
      expect(id.value).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    });

    it("should create different ids when called multiple times", () => {
      // Given
      const type = "booking";

      // When
      const id1 = givenNewId(type);
      const id2 = givenNewId(type);

      // Then
      expect(id1.value).not.toBe(id2.value);
    });

    it("should work with all id types", () => {
      // Given
      const types = ["user", "room", "booking", "payment"] as const;

      // When & Then
      for (const type of types) {
        const id = givenNewId(type);
        expect(id).toBeInstanceOf(Id);
        expect(id.value).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
      }
    });
  });
});
