import { RefreshToken } from "@/auth/domain/value-objects/refresh-token";

describe("RefreshToken", () => {
  describe("creation", () => {
    test("should create valid refresh token", () => {
      // Given
      const validToken =
        "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";

      // When
      const result = RefreshToken.create(validToken);

      // Then
      expect(result.isRight()).toBe(true);
      const refreshToken = result.getRight();
      expect(refreshToken.token).toBe(validToken);
    });

    test("should reject empty token", () => {
      // Given
      const emptyToken = "";

      // When
      const result = RefreshToken.create(emptyToken);

      // Then
      expect(result.isLeft()).toBe(true);
      expect(result.getLeft().name).toBe("InvalidRefreshTokenError");
    });

    test("should reject null token", () => {
      // Given
      const nullToken = null as unknown as string;

      // When
      const result = RefreshToken.create(nullToken);

      // Then
      expect(result.isLeft()).toBe(true);
      expect(result.getLeft().name).toBe("InvalidRefreshTokenError");
    });

    test("should reject undefined token", () => {
      // Given
      const undefinedToken = undefined as unknown as string;

      // When
      const result = RefreshToken.create(undefinedToken);

      // Then
      expect(result.isLeft()).toBe(true);
      expect(result.getLeft().name).toBe("InvalidRefreshTokenError");
    });

    test("should reject token that is too long", () => {
      // Given
      const tooLongToken = "a".repeat(2049);

      // When
      const result = RefreshToken.create(tooLongToken);

      // Then
      expect(result.isLeft()).toBe(true);
      expect(result.getLeft().name).toBe("InvalidRefreshTokenError");
    });

    test("should accept token at max length", () => {
      // Given
      const maxLengthToken = "a".repeat(2048);

      // When
      const result = RefreshToken.create(maxLengthToken);

      // Then
      expect(result.isRight()).toBe(true);
    });

    test("should accept token with whitespace that gets trimmed", () => {
      // Given
      const tokenWithWhitespace = "  valid-token  ";

      // When
      const result = RefreshToken.create(tokenWithWhitespace);

      // Then
      expect(result.isRight()).toBe(true);
      const refreshToken = result.getRight();
      expect(refreshToken.token).toBe("  valid-token  "); // Original value is preserved
    });
  });

  describe("isJWT", () => {
    test("should identify JWT format correctly", () => {
      // Given
      const jwtToken =
        "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";
      const refreshToken = RefreshToken.create(jwtToken).getRight();

      // When
      const isJWT = refreshToken.isJWT();

      // Then
      expect(isJWT).toBe(true);
    });

    test("should identify non-JWT format correctly", () => {
      // Given
      const nonJwtToken = "simple-refresh-token";
      const refreshToken = RefreshToken.create(nonJwtToken).getRight();

      // When
      const isJWT = refreshToken.isJWT();

      // Then
      expect(isJWT).toBe(false);
    });
  });

  describe("toString", () => {
    test("should partially mask long tokens", () => {
      // Given
      const longToken = "abcdefghijklmnopqrstuvwxyz";
      const refreshToken = RefreshToken.create(longToken).getRight();

      // When
      const stringRepresentation = refreshToken.toString();

      // Then
      expect(stringRepresentation).toBe("abcd...wxyz");
    });

    test("should hide short tokens completely", () => {
      // Given
      const shortToken = "abc";
      const refreshToken = RefreshToken.create(shortToken).getRight();

      // When
      const stringRepresentation = refreshToken.toString();

      // Then
      expect(stringRepresentation).toBe("[REFRESH_TOKEN]");
    });
  });
});
