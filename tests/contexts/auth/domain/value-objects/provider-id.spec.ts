import { ProviderId } from "@/auth/domain/value-objects/provider-id";

describe("ProviderId", () => {
  describe("creation", () => {
    test("should create valid provider ID", () => {
      // Given
      const validId = "auth0|12345678901234567890";
      // When
      const result = ProviderId.create(validId);
      // Then
      expect(result.isRight()).toBe(true);
      const providerId = result.getRight();
      expect(providerId.id).toBe(validId);
    });

    test("should accept alphanumeric IDs", () => {
      // Given
      const alphanumericId = "user123abc";
      // When
      const result = ProviderId.create(alphanumericId);
      // Then
      expect(result.isRight()).toBe(true);
    });

    test("should accept IDs with common separators", () => {
      // Given
      const separatorIds = [
        "clerk_user_123",
        "cognito-user-456",
        "auth0|user789",
        "firebase:user:abc",
        "user.123@provider",
      ];
      for (const id of separatorIds) {
        // When
        const result = ProviderId.create(id);
        // Then
        expect(result.isRight()).toBe(true);
      }
    });

    test("should reject empty ID", () => {
      // Given
      const emptyId = "";
      // When
      const result = ProviderId.create(emptyId);
      // Then
      expect(result.isLeft()).toBe(true);
      expect(result.getLeft().name).toBe("InvalidProviderIdError");
    });

    test("should reject null ID", () => {
      // Given
      const nullId = null as unknown as string;
      // When
      const result = ProviderId.create(nullId);
      // Then
      expect(result.isLeft()).toBe(true);
      expect(result.getLeft().name).toBe("InvalidProviderIdError");
    });

    test("should reject ID that is too long", () => {
      // Given
      const tooLongId = "a".repeat(256);
      // When
      const result = ProviderId.create(tooLongId);
      // Then
      expect(result.isLeft()).toBe(true);
      expect(result.getLeft().name).toBe("InvalidProviderIdError");
    });

    test("should reject ID with invalid characters", () => {
      // Given
      const invalidIds = ["user<script>", "user with spaces", "user;drop table", "user#hash", "user%percent"];
      for (const id of invalidIds) {
        // When
        const result = ProviderId.create(id);
        // Then
        expect(result.isLeft()).toBe(true);
        expect(result.getLeft().name).toBe("InvalidProviderIdError");
      }
    });
  });

  describe("toString", () => {
    test("should return the raw ID value", () => {
      // Given
      const idValue = "auth0|12345";
      const providerId = ProviderId.create(idValue).getRight();
      // When
      const stringRepresentation = providerId.toString();
      // Then
      expect(stringRepresentation).toBe(idValue);
    });
  });
});
