import { ProviderId } from "../../domain/value-objects/provider-id";
import { MockAuthProvider } from "../../infrastructure/providers/mock-auth-provider";
import type { VerifyTokenDTO } from "../dtos/verify-token.dto";
import { VerifyTokenUseCase } from "./verify-token.usecase";

describe("VerifyTokenUseCase", () => {
  let useCase: VerifyTokenUseCase;
  let mockProvider: MockAuthProvider;

  beforeEach(() => {
    mockProvider = new MockAuthProvider();
    useCase = new VerifyTokenUseCase(mockProvider);
  });

  describe("execute", () => {
    test("should verify valid token", async () => {
      // Given
      const token = "valid-test-token";
      const providerId = "test-user-id";
      mockProvider.addValidToken(token, providerId);

      const dto: VerifyTokenDTO = {
        token,
      };

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).toMatchObject({
        valid: true,
      });

      if ("providerId" in result) {
        expect(result.providerId).toBeInstanceOf(ProviderId);
        expect(result.providerId.id).toBe(providerId);
      }
    });

    test("should reject invalid token", async () => {
      // Given
      const dto: VerifyTokenDTO = {
        token: "invalid-token",
      };

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).toMatchObject({
        name: "TokenVerificationFailedError",
        message: "Token verification failed - invalid or expired token",
      });
    });

    test("should reject empty token", async () => {
      // Given
      const dto: VerifyTokenDTO = {
        token: "",
      };

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).toMatchObject({
        name: "InvalidAuthTokenError",
        message: "Auth token is invalid or has incorrect format",
      });
    });

    test("should reject null token", async () => {
      // Given
      const dto: VerifyTokenDTO = {
        token: null as unknown as string,
      };

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).toMatchObject({
        name: "InvalidAuthTokenError",
        message: "Auth token is invalid or has incorrect format",
      });
    });

    test("should handle expired token", async () => {
      // Given
      const token = "expired-token";
      const providerId = "test-user-id";
      // Add token with negative expiration (already expired)
      mockProvider.addValidToken(token, providerId, -10);

      const dto: VerifyTokenDTO = {
        token,
      };

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).toMatchObject({
        name: "TokenVerificationFailedError",
        message: "Token verification failed - invalid or expired token",
      });
    });
  });
});
