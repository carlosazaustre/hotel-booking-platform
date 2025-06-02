/**
 * Authentication provider interface for external auth services.
 * This interface abstracts authentication logic allowing easy switching
 * between providers like Clerk, Auth0, AWS Cognito, etc.
 */
export interface AuthProvider {
  /**
   * Verifies user credentials and returns the userId if valid
   * @param email User email
   * @param password User password
   * @returns userId if authentication successful, null otherwise
   */
  authenticate(email: string, password: string): Promise<string | null>;

  /**
   * Validates and decodes a token (e.g., JWT from external provider)
   * @param token Authentication token to verify
   * @returns Decoded token data with userId if valid, null otherwise
   */
  verifyToken(token: string): Promise<{ userId: string } | null>;

  /**
   * Registers a new user with the external provider
   * @param email User email
   * @param password User password
   * @param userData Additional user data
   * @returns userId if registration successful, null otherwise
   */
  register(email: string, password: string, userData?: Record<string, unknown>): Promise<string | null>;

  /**
   * Logs out user and invalidates tokens if supported by provider
   * @param userId User identifier
   * @returns true if logout successful
   */
  logout(userId: string): Promise<boolean>;

  /**
   * Refreshes authentication token if supported by provider
   * @param refreshToken Refresh token
   * @returns New access token if successful, null otherwise
   */
  refreshToken(refreshToken: string): Promise<string | null>;
}
