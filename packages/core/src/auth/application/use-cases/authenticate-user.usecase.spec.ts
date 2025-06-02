import { beforeEach, describe, expect, test } from "vitest";
import { MockAuthProvider } from "../../infrastructure/providers/mock-auth-provider";
import type { AuthenticateUserDTO } from "../dtos/authenticate-user.dto";
import { AuthenticateUserUseCase } from "./authenticate-user.usecase";

describe("AuthenticateUserUseCase", () => {
  let useCase: AuthenticateUserUseCase;
  let mockProvider: MockAuthProvider;

  beforeEach(() => {
    mockProvider = new MockAuthProvider();
    useCase = new AuthenticateUserUseCase(mockProvider);
  });

  describe("execute", () => {
    test("should authenticate user with valid credentials", async () => {
      // Given
      const dto: AuthenticateUserDTO = {
        email: "test@example.com",
        password: "Password123",
      };

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).toEqual({
        userId: "test-user-id-1",
        success: true,
      });
    });

    test("should reject authentication with invalid email", async () => {
      // Given
      const dto: AuthenticateUserDTO = {
        email: "invalid@example.com",
        password: "Password123",
      };

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).toMatchObject({
        name: "AuthenticationFailedError",
        message: "Authentication failed - invalid credentials",
      });
    });

    test("should reject authentication with invalid password", async () => {
      // Given
      const dto: AuthenticateUserDTO = {
        email: "test@example.com",
        password: "WrongPassword",
      };

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).toMatchObject({
        name: "AuthenticationFailedError",
        message: "Authentication failed - invalid credentials",
      });
    });

    test("should reject authentication with empty email", async () => {
      // Given
      const dto: AuthenticateUserDTO = {
        email: "",
        password: "Password123",
      };

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).toMatchObject({
        name: "ApplicationAuthenticationError",
        message: "Email and password are required",
      });
    });

    test("should reject authentication with empty password", async () => {
      // Given
      const dto: AuthenticateUserDTO = {
        email: "test@example.com",
        password: "",
      };

      // When
      const result = await useCase.execute(dto);

      // Then
      expect(result).toMatchObject({
        name: "ApplicationAuthenticationError",
        message: "Email and password are required",
      });
    });
  });
});
