import { beforeEach, describe, expect, test } from "vitest";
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
      const userId = "test-user-id";
      mockProvider.addValidToken(token, userId);

      const dto: VerifyTokenDTO = {
        token,
      };

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).toEqual({
        userId,
        valid: true,
      });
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
        name: "ApplicationTokenVerificationError",
        message: "Invalid token format",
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
        name: "ApplicationTokenVerificationError",
        message: "Invalid token format",
      });
    });

    test("should handle expired token", async () => {
      // Given
      const token = "expired-token";
      const userId = "test-user-id";
      // Add token with negative expiration (already expired)
      mockProvider.addValidToken(token, userId, -10);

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
