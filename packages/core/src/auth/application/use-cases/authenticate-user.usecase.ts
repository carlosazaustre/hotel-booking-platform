import type { ValidationError } from "../../../_shared/validation/validation-error";
import { Email } from "../../../users/domain/value-objects/email";
import { Password } from "../../../users/domain/value-objects/password";
import { AuthProviderUnavailableError, AuthenticationFailedError } from "../../domain/errors/authentication.error";
import type { AuthProvider } from "../../domain/services/auth-provider";
import type { AuthenticateUserDTO, AuthenticationResultDTO } from "../dtos/authenticate-user.dto";

/**
 * Use case for authenticating a user through external provider
 */
export class AuthenticateUserUseCase {
  constructor(private readonly authProvider: AuthProvider) {}

  async execute(dto: AuthenticateUserDTO): Promise<AuthenticationResultDTO | ValidationError> {
    try {
      // Create value objects with their own validation
      const emailResult = Email.create(dto.email);
      if (emailResult.isLeft()) {
        return emailResult.getLeft();
      }

      const passwordResult = Password.create(dto.password);
      if (passwordResult.isLeft()) {
        return passwordResult.getLeft();
      }

      const email = emailResult.getRight();
      const password = passwordResult.getRight();

      // Delegate authentication to external provider
      const providerId = await this.authProvider.authenticate(email, password);

      if (!providerId) {
        return new AuthenticationFailedError();
      }

      return {
        providerId,
        success: true,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown authentication provider error";
      return new AuthProviderUnavailableError(errorMessage);
    }
  }
}
