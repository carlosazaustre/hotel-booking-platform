import type { Email } from "../../../users/domain/value-objects/email";
import type { Password } from "../../../users/domain/value-objects/password";
import type { AuthToken } from "../value-objects/auth-token";
import type { ProviderId } from "../value-objects/provider-id";
import type { RefreshToken } from "../value-objects/refresh-token";

/**
 * Authentication provider interface for external auth services.
 * This interface abstracts authentication logic allowing easy switching
 * between providers like Clerk, Auth0, AWS Cognito, etc.
 */
export interface AuthProvider {
  /**
   * Verifies user credentials and returns the provider userId if valid
   * @param email User email value object
   * @param password User password value object
   * @returns ProviderId if authentication successful, null otherwise
   */
  authenticate(email: Email, password: Password): Promise<ProviderId | null>;

  /**
   * Validates and decodes a token (e.g., JWT from external provider)
   * @param token Authentication token value object
   * @returns Decoded token data with ProviderId if valid, null otherwise
   */
  verifyToken(token: AuthToken): Promise<{ userId: ProviderId } | null>;

  /**
   * Registers a new user with the external provider
   * @param email User email value object
   * @param password User password value object
   * @param userData Additional user data
   * @returns ProviderId if registration successful, null otherwise
   */
  register(email: Email, password: Password, userData?: Record<string, unknown>): Promise<ProviderId | null>;

  /**
   * Logs out user and invalidates tokens if supported by provider
   * @param providerId Provider user identifier
   * @returns true if logout successful
   */
  logout(providerId: ProviderId): Promise<boolean>;

  /**
   * Refreshes authentication token if supported by provider
   * @param refreshToken Refresh token value object
   * @returns New access token if successful, null otherwise
   */
  refreshToken(refreshToken: RefreshToken): Promise<AuthToken | null>;
}
