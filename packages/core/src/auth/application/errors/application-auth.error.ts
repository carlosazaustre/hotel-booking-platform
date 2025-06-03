import type { ValidationError } from "../../../_shared/validation/validation-error";

export class ApplicationAuthenticationError implements ValidationError {
  readonly name = "ApplicationAuthenticationError";
  readonly message: string;

  constructor(details?: string) {
    this.message = details ?? "Authentication failed at application level";
  }

  toString(): string {
    return `${this.name}: ${this.message}`;
  }
}

export class ApplicationTokenVerificationError implements ValidationError {
  readonly name = "ApplicationTokenVerificationError";
  readonly message: string;

  constructor(details?: string) {
    this.message = details ?? "Token verification failed at application level";
  }

  toString(): string {
    return `${this.name}: ${this.message}`;
  }
}
