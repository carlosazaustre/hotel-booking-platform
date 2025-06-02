import type { Email } from "../../../users/domain/value-objects/email";
import type { Password } from "../../../users/domain/value-objects/password";
import type { AuthProvider } from "../../domain/services/auth-provider";
import type { AuthToken } from "../../domain/value-objects/auth-token";

/**
 * Mock implementation of AuthProvider for testing and development.
 * In production, this would be replaced with actual provider implementations
 * like ClerkAuthProvider, Auth0Provider, etc.
 */
export class MockAuthProvider implements AuthProvider {
  private readonly validCredentials = new Map<string, { expectedPassword: string; userId: string }>();
  private readonly validTokens = new Map<string, { userId: string; expiresAt: Date }>();

  constructor() {
    // Add some test users for development
    this.validCredentials.set("test@example.com", {
      expectedPassword: "Password123",
      userId: "test-user-id-1",
    });
    this.validCredentials.set("admin@example.com", {
      expectedPassword: "AdminPass123",
      userId: "admin-user-id-1",
    });
  }

  async authenticate(email: Email, password: Password): Promise<string | null> {
    const credentials = this.validCredentials.get(email.value);

    if (!credentials) {
      return null;
    }

    // For mock provider, verify the password against the expected plain password
    // In a real provider, the external service would handle this verification
    if (!password.verify(credentials.expectedPassword)) {
      return null;
    }

    return credentials.userId;
  }

  async verifyToken(token: AuthToken): Promise<{ userId: string } | null> {
    const tokenData = this.validTokens.get(token.value);

    if (!tokenData || tokenData.expiresAt < new Date()) {
      return null;
    }

    return { userId: tokenData.userId };
  }

  async register(email: Email, password: Password, userData?: Record<string, unknown>): Promise<string | null> {
    // Simple mock registration
    if (this.validCredentials.has(email.value)) {
      return null; // User already exists
    }

    const userId = `user-${Date.now()}`;
    // For mock, we don't store the actual password, just note that user is registered
    this.validCredentials.set(email.value, { expectedPassword: "[registered]", userId });

    return userId;
  }

  async logout(userId: string): Promise<boolean> {
    // Remove all tokens for this user
    for (const [token, data] of this.validTokens) {
      if (data.userId === userId) {
        this.validTokens.delete(token);
      }
    }
    return true;
  }

  async refreshToken(refreshToken: string): Promise<string | null> {
    // Simple mock refresh - in real implementation this would validate refresh token
    // and return new access token
    return `new-token-${Date.now()}`;
  }

  // Helper methods for testing
  addValidToken(token: string, userId: string, expiresInMinutes = 60): void {
    const expiresAt = new Date(Date.now() + expiresInMinutes * 60 * 1000);
    this.validTokens.set(token, { userId, expiresAt });
  }

  addValidUser(email: string, password: string, userId: string): void {
    this.validCredentials.set(email, { expectedPassword: password, userId });
  }
}
