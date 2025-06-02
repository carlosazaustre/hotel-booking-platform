import type { ValidationError } from "../../../_shared/validation/validation-error";

export class AuthenticationFailedError implements ValidationError {
  readonly name = "AuthenticationFailedError";
  readonly message = "Authentication failed - invalid credentials";

  toString(): string {
    return `${this.name}: ${this.message}`;
  }
}

export class TokenVerificationFailedError implements ValidationError {
  readonly name = "TokenVerificationFailedError";
  readonly message = "Token verification failed - invalid or expired token";

  toString(): string {
    return `${this.name}: ${this.message}`;
  }
}

export class AuthProviderUnavailableError implements ValidationError {
  readonly name = "AuthProviderUnavailableError";
  readonly message = "Authentication provider is currently unavailable";

  toString(): string {
    return `${this.name}: ${this.message}`;
  }
}
