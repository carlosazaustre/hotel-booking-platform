import type { ValidationError } from "../../../_shared/validation/validation-error";
import { AuthProviderUnavailableError, TokenVerificationFailedError } from "../../domain/errors/authentication.error";
import type { AuthProvider } from "../../domain/services/auth-provider";
import { AuthToken } from "../../domain/value-objects/auth-token";
import type { TokenVerificationResultDTO, VerifyTokenDTO } from "../dtos/verify-token.dto";
import { ApplicationTokenVerificationError } from "../errors/application-auth.error";

/**
 * Use case for verifying authentication tokens through external provider
 */
export class VerifyTokenUseCase {
  constructor(private readonly authProvider: AuthProvider) {}

  async execute(dto: VerifyTokenDTO): Promise<TokenVerificationResultDTO | ValidationError> {
    try {
      // Validate token format
      const tokenOrError = AuthToken.create(dto.token);
      if (tokenOrError.isLeft()) {
        return new ApplicationTokenVerificationError("Invalid token format");
      }

      const authToken = tokenOrError.getRight();

      // Delegate token verification to external provider
      const verificationResult = await this.authProvider.verifyToken(authToken.token);

      if (!verificationResult || !verificationResult.userId) {
        return new TokenVerificationFailedError();
      }

      return {
        userId: verificationResult.userId,
        valid: true,
      };
    } catch (error) {
      // Handle provider errors
      return new AuthProviderUnavailableError();
    }
  }
}
