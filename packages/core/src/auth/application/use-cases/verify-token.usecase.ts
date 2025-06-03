import type { ValidationError } from "../../../_shared/validation/validation-error";
import { AuthProviderUnavailableError, TokenVerificationFailedError } from "../../domain/errors/authentication.error";
import type { AuthProvider } from "../../domain/services/auth-provider";
import { AuthToken } from "../../domain/value-objects/auth-token";
import type { TokenVerificationResultDTO, VerifyTokenDTO } from "../dtos/verify-token.dto";

/**
 * Use case for verifying authentication tokens through external provider
 */
export class VerifyTokenUseCase {
  constructor(private readonly authProvider: AuthProvider) {}

  async execute(dto: VerifyTokenDTO): Promise<TokenVerificationResultDTO | ValidationError> {
    try {
      // Validate token format using value object
      const tokenResult = AuthToken.create(dto.token);
      if (tokenResult.isLeft()) {
        return tokenResult.getLeft();
      }

      const authToken = tokenResult.getRight();

      // Delegate token verification to external provider
      const verificationResult = await this.authProvider.verifyToken(authToken);

      if (!verificationResult?.userId) {
        return new TokenVerificationFailedError();
      }

      return {
        providerId: verificationResult.userId,
        valid: true,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown authentication provider error";
      return new AuthProviderUnavailableError(errorMessage);
    }
  }
}
