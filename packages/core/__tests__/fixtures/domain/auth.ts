import { AuthToken } from "../../../src/auth/domain/value-objects/auth-token";
import { RefreshToken } from "../../../src/auth/domain/value-objects/refresh-token";

/**
 * Auth module test builders
 */

export function givenValidAuthToken(token?: string): AuthToken {
  return AuthToken.create(token || givenValidTokenString()).getOrThrow();
}

export function givenValidTokenString(): string {
  return "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";
}

export function givenAnotherValidTokenString(): string {
  return "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI5ODc2NTQzMjEwIiwibmFtZSI6IkphbmUgRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.abc123def456ghi789jkl012mno345pqr678stu901vwx234yz";
}

export function givenSimpleToken(): string {
  return "simple-access-token-123";
}

export function givenExpiredToken(): string {
  return "expired-token-456";
}

export function givenInvalidTokenString(): string {
  return "";
}

export function givenValidRefreshToken(token?: string): RefreshToken {
  return RefreshToken.create(token || givenValidRefreshTokenString()).getOrThrow();
}

export function givenValidRefreshTokenString(): string {
  return "refresh_eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";
}

export function givenSimpleRefreshToken(): string {
  return "simple-refresh-token-123";
}

export function givenExpiredRefreshToken(): string {
  return "expired-refresh-token-456";
}

export function givenInvalidRefreshTokenString(): string {
  return "";
}
