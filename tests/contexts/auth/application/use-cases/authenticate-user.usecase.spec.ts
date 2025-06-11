import { ProviderId } from "@/auth/domain/value-objects/provider-id";
import { MockAuthProvider } from "@/auth/infrastructure/providers/mock-auth-provider";
import type { AuthenticateUserDTO } from "@/auth/application/dtos/authenticate-user.dto";
import { AuthenticateUserUseCase } from "@/auth/application/use-cases/authenticate-user.usecase";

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
      expect(result).toMatchObject({
        success: true,
      });

      if ("providerId" in result) {
        expect(result.providerId).toBeInstanceOf(ProviderId);
        expect(result.providerId.id).toBe("mock-provider|test-user-1");
      }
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

    test("should reject authentication with wrong password", async () => {
      // Given - using valid password format but wrong for authentication
      const dto: AuthenticateUserDTO = {
        email: "test@example.com",
        password: "ValidButWrong123",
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
        name: "EmailRequiredError",
        message: "Email is required",
      });
    });

    test("should reject authentication with invalid password format", async () => {
      // Given
      const dto: AuthenticateUserDTO = {
        email: "test@example.com",
        password: "weak",
      };
      // When
      const result = await useCase.execute(dto);
      // Then
      expect(result).toMatchObject({
        name: "InvalidPasswordError",
        message: "Password does not meet complexity requirements",
      });
    });
  });
});
