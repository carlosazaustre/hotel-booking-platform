import { RefreshToken } from "../auth/domain/value-objects/refresh-token";
import {
  givenExpiredRefreshToken,
  givenInvalidRefreshTokenString,
  givenSimpleRefreshToken,
  givenValidRefreshToken,
  givenValidRefreshTokenString,
} from "./fixtures/auth";

describe("Auth Fixtures", () => {
  describe("RefreshToken fixtures", () => {
    test("should create valid RefreshToken from fixture", () => {
      // When
      const refreshToken = givenValidRefreshToken();

      // Then
      expect(refreshToken).toBeInstanceOf(RefreshToken);
      expect(refreshToken.token).toBe(givenValidRefreshTokenString());
    });

    test("should create RefreshToken with custom token", () => {
      // Given
      const customToken = "custom-refresh-token-123";

      // When
      const refreshToken = givenValidRefreshToken(customToken);

      // Then
      expect(refreshToken).toBeInstanceOf(RefreshToken);
      expect(refreshToken.token).toBe(customToken);
    });

    test("should provide valid refresh token string", () => {
      // When
      const tokenString = givenValidRefreshTokenString();

      // Then
      expect(tokenString).toBeDefined();
      expect(typeof tokenString).toBe("string");
      expect(tokenString.length).toBeGreaterThan(0);

      // Should be able to create RefreshToken from it
      const result = RefreshToken.create(tokenString);
      expect(result.isRight()).toBe(true);
    });

    test("should provide simple refresh token", () => {
      // When
      const tokenString = givenSimpleRefreshToken();

      // Then
      expect(tokenString).toBe("simple-refresh-token-123");

      // Should be able to create RefreshToken from it
      const result = RefreshToken.create(tokenString);
      expect(result.isRight()).toBe(true);
    });

    test("should provide expired refresh token", () => {
      // When
      const tokenString = givenExpiredRefreshToken();

      // Then
      expect(tokenString).toBe("expired-refresh-token-456");

      // Should be able to create RefreshToken from it
      const result = RefreshToken.create(tokenString);
      expect(result.isRight()).toBe(true);
    });

    test("should provide invalid refresh token string", () => {
      // When
      const tokenString = givenInvalidRefreshTokenString();

      // Then
      expect(tokenString).toBe("");

      // Should not be able to create RefreshToken from it
      const result = RefreshToken.create(tokenString);
      expect(result.isLeft()).toBe(true);
    });
  });
});
