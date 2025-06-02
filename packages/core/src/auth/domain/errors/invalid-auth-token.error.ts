import type { ValidationError } from "../../../_shared/validation/validation-error";

export class InvalidAuthTokenError implements ValidationError {
  readonly name = "InvalidAuthTokenError";
  readonly message = "Auth token is invalid or has incorrect format";

  toString(): string {
    return `${this.name}: ${this.message}`;
  }
}
