import { ValidationError } from "../../../_shared/validation/validation-error";

export class InvalidAuthTokenError extends ValidationError {
  constructor(message = "Auth token is invalid or has incorrect format") {
    super({ field: "token", message, code: "invalid_auth_token" });
    this.name = "InvalidAuthTokenError";
  }
}
