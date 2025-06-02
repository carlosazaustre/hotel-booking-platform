import type { Email } from "../../../users/domain/value-objects/email";
import type { Password } from "../../../users/domain/value-objects/password";
import type { AuthToken } from "../value-objects/auth-token";

/**
 * Authentication provider interface for external auth services.
 * This interface abstracts authentication logic allowing easy switching
 * between providers like Clerk, Auth0, AWS Cognito, etc.
 */
export interface AuthProvider {
  /**
   * Verifies user credentials and returns the userId if valid
   * @param email User email value object
   * @param password User password value object
   * @returns userId if authentication successful, null otherwise
   */
  authenticate(email: Email, password: Password): Promise<string | null>;

  /**
   * Validates and decodes a token (e.g., JWT from external provider)
   * @param token Authentication token value object
   * @returns Decoded token data with userId if valid, null otherwise
   */
  verifyToken(token: AuthToken): Promise<{ userId: string } | null>;

  /**
   * Registers a new user with the external provider
   * @param email User email value object
   * @param password User password value object
   * @param userData Additional user data
   * @returns userId if registration successful, null otherwise
   */
  register(email: Email, password: Password, userData?: Record<string, unknown>): Promise<string | null>;

  /**
   * Logs out user and invalidates tokens if supported by provider
   * @param userId User identifier
   * @returns true if logout successful
   */
  logout(userId: string): Promise<boolean>;

  /**
   * Refreshes authentication token if supported by provider
   * @param refreshToken Refresh token string
   * @returns New access token if successful, null otherwise
   */
  refreshToken(refreshToken: string): Promise<string | null>;
}
