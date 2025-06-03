import { ValidationError } from "../../../_shared/validation/validation-error";

export class AuthenticationFailedError extends ValidationError {
  constructor(message = "Authentication failed - invalid credentials") {
    super({ field: "credentials", message, code: "authentication_failed" });
    this.name = "AuthenticationFailedError";
  }
}

export class TokenVerificationFailedError extends ValidationError {
  constructor(message = "Token verification failed - invalid or expired token") {
    super({ field: "token", message, code: "token_verification_failed" });
    this.name = "TokenVerificationFailedError";
  }
}

export class AuthProviderUnavailableError extends ValidationError {
  constructor(message = "Authentication provider is currently unavailable") {
    super({ field: "provider", message, code: "auth_provider_unavailable" });
    this.name = "AuthProviderUnavailableError";
  }
}
