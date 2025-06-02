import type { ValidationError } from "../../../_shared/validation/validation-error";
import { AuthProviderUnavailableError, AuthenticationFailedError } from "../../domain/errors/authentication.error";
import type { AuthProvider } from "../../domain/services/auth-provider";
import type { AuthenticateUserDTO, AuthenticationResultDTO } from "../dtos/authenticate-user.dto";
import { ApplicationAuthenticationError } from "../errors/application-auth.error";

/**
 * Use case for authenticating a user through external provider
 */
export class AuthenticateUserUseCase {
  constructor(private readonly authProvider: AuthProvider) {}

  async execute(dto: AuthenticateUserDTO): Promise<AuthenticationResultDTO | ValidationError> {
    try {
      // Basic validation
      if (!dto.email || !dto.password) {
        return new ApplicationAuthenticationError("Email and password are required");
      }

      // Delegate authentication to external provider
      const userId = await this.authProvider.authenticate(dto.email, dto.password);

      if (!userId) {
        return new AuthenticationFailedError();
      }

      return {
        userId,
        success: true,
      };
    } catch (error) {
      // Handle provider errors
      return new AuthProviderUnavailableError();
    }
  }
}
