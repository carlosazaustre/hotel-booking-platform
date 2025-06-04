import type { Email } from "../../../users/domain/value-objects/email";
import type { Password } from "../../../users/domain/value-objects/password";
import type { AuthProvider } from "../../domain/services/auth-provider";
import { AuthToken } from "../../domain/value-objects/auth-token";
import { ProviderId } from "../../domain/value-objects/provider-id";
import type { RefreshToken } from "../../domain/value-objects/refresh-token";

/**
 * Mock implementation of AuthProvider for testing and development.
 * In production, this would be replaced with actual provider implementations
 * like ClerkAuthProvider, Auth0Provider, etc.
 */
export class MockAuthProvider implements AuthProvider {
  private readonly validCredentials = new Map<string, { expectedPassword: string; providerId: string }>();
  private readonly validTokens = new Map<string, { providerId: string; expiresAt: Date }>();

  constructor() {
    // Add some test users for development
    this.validCredentials.set("test@example.com", {
      expectedPassword: "Password123",
      providerId: "mock-provider|test-user-1",
    });
    this.validCredentials.set("admin@example.com", {
      expectedPassword: "AdminPass123",
      providerId: "mock-provider|admin-user-1",
    });
  }

  async authenticate(email: Email, password: Password): Promise<ProviderId | null> {
    const credentials = this.validCredentials.get(email.value);

    if (!credentials) {
      return null;
    }

    // For mock provider, verify the password against the expected plain password
    // In a real provider, the external service would handle this verification
    if (!password.verify(credentials.expectedPassword)) {
      return null;
    }

    const providerIdResult = ProviderId.create(credentials.providerId);
    return providerIdResult.isRight() ? providerIdResult.getRight() : null;
  }

  async verifyToken(token: AuthToken): Promise<{ userId: ProviderId } | null> {
    const tokenData = this.validTokens.get(token.value);

    if (!tokenData || tokenData.expiresAt < new Date()) {
      return null;
    }

    const providerIdResult = ProviderId.create(tokenData.providerId);
    return providerIdResult.isRight() ? { userId: providerIdResult.getRight() } : null;
  }

  async register(email: Email, password: Password, userData?: Record<string, unknown>): Promise<ProviderId | null> {
    // Simple mock registration
    if (this.validCredentials.has(email.value)) {
      return null; // User already exists
    }

    const providerIdValue = `mock-provider|user-${Date.now()}`;
    const providerIdResult = ProviderId.create(providerIdValue);

    if (providerIdResult.isLeft()) {
      return null;
    }

    const providerId = providerIdResult.getRight();
    // For mock, we don't store the actual password, just note that user is registered
    this.validCredentials.set(email.value, { expectedPassword: "[registered]", providerId: providerId.id });

    return providerId;
  }

  async logout(providerId: ProviderId): Promise<boolean> {
    // Remove all tokens for this user
    for (const [token, data] of this.validTokens) {
      if (data.providerId === providerId.id) {
        this.validTokens.delete(token);
      }
    }
    return true;
  }

  async refreshToken(refreshToken: RefreshToken): Promise<AuthToken | null> {
    // Simple mock refresh - in real implementation this would validate refresh token
    // and return new access token
    const newTokenString = `new-token-${Date.now()}`;
    const authTokenResult = AuthToken.create(newTokenString);
    return authTokenResult.isRight() ? authTokenResult.getRight() : null;
  }

  // Helper methods for testing
  addValidToken(token: string, providerId: string, expiresInMinutes = 60): void {
    const expiresAt = new Date(Date.now() + expiresInMinutes * 60 * 1000);
    this.validTokens.set(token, { providerId, expiresAt });
  }

  addValidUser(email: string, password: string, providerId: string): void {
    this.validCredentials.set(email, { expectedPassword: password, providerId });
  }
}
