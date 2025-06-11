import { AuthToken } from "@/auth/domain/value-objects/auth-token";
import { RefreshToken } from "@/auth/domain/value-objects/refresh-token";
import { MockAuthProvider } from "@/auth/infrastructure/providers/mock-auth-provider";

describe("MockAuthProvider", () => {
  let provider: MockAuthProvider;

  beforeEach(() => {
    provider = new MockAuthProvider();
  });

  describe("refreshToken", () => {
    test("should return new AuthToken when given valid RefreshToken", async () => {
      // Given
      const refreshTokenString = "valid-refresh-token-123";
      const refreshToken = RefreshToken.create(refreshTokenString).getRight();

      // When
      const result = await provider.refreshToken(refreshToken);

      // Then
      expect(result).not.toBeNull();
      expect(result).toBeInstanceOf(AuthToken);
      expect(result?.token).toMatch(/^new-token-\d+$/);
    });

    test("should handle JWT refresh token", async () => {
      // Given
      const jwtRefreshToken =
        "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";
      const refreshToken = RefreshToken.create(jwtRefreshToken).getRight();

      // When
      const result = await provider.refreshToken(refreshToken);

      // Then
      expect(result).not.toBeNull();
      expect(result).toBeInstanceOf(AuthToken);
      expect(result?.token).toMatch(/^new-token-\d+$/);
    });
  });
});
