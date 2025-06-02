import { describe, expect, test } from "vitest";
import { AuthToken } from "./auth-token";

describe("AuthToken", () => {
  describe("creation", () => {
    test("should create valid auth token", () => {
      // Given
      const validToken =
        "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";

      // When
      const result = AuthToken.create(validToken);

      // Then
      expect(result.isRight()).toBe(true);
      const authToken = result.getRight();
      expect(authToken.token).toBe(validToken);
    });

    test("should reject empty token", () => {
      // Given
      const emptyToken = "";

      // When
      const result = AuthToken.create(emptyToken);

      // Then
      expect(result.isLeft()).toBe(true);
      expect(result.getLeft().name).toBe("InvalidAuthTokenError");
    });

    test("should reject null token", () => {
      // Given
      const nullToken = null as unknown as string;

      // When
      const result = AuthToken.create(nullToken);

      // Then
      expect(result.isLeft()).toBe(true);
      expect(result.getLeft().name).toBe("InvalidAuthTokenError");
    });

    test("should reject token that is too long", () => {
      // Given
      const tooLongToken = "a".repeat(2049);

      // When
      const result = AuthToken.create(tooLongToken);

      // Then
      expect(result.isLeft()).toBe(true);
      expect(result.getLeft().name).toBe("InvalidAuthTokenError");
    });
  });

  describe("isJWT", () => {
    test("should identify JWT format correctly", () => {
      // Given
      const jwtToken = "header.payload.signature";
      const authToken = AuthToken.create(jwtToken).getRight();

      // When
      const isJWT = authToken.isJWT();

      // Then
      expect(isJWT).toBe(true);
    });

    test("should identify non-JWT format correctly", () => {
      // Given
      const nonJwtToken = "simple-token";
      const authToken = AuthToken.create(nonJwtToken).getRight();

      // When
      const isJWT = authToken.isJWT();

      // Then
      expect(isJWT).toBe(false);
    });
  });

  describe("toString", () => {
    test("should partially mask long tokens", () => {
      // Given
      const longToken = "abcdefghijklmnopqrstuvwxyz";
      const authToken = AuthToken.create(longToken).getRight();

      // When
      const stringRepresentation = authToken.toString();

      // Then
      expect(stringRepresentation).toBe("abcd...wxyz");
    });

    test("should hide short tokens completely", () => {
      // Given
      const shortToken = "abc";
      const authToken = AuthToken.create(shortToken).getRight();

      // When
      const stringRepresentation = authToken.toString();

      // Then
      expect(stringRepresentation).toBe("[TOKEN]");
    });
  });
});
