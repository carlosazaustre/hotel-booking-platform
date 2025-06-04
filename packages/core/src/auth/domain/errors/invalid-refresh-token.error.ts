import { ValidationError } from "../../../_shared/validation/validation-error";

export class InvalidRefreshTokenError extends ValidationError {
  constructor(message = "Refresh token is invalid or has incorrect format") {
    super({ field: "refreshToken", message, code: "invalid_refresh_token" });
    this.name = "InvalidRefreshTokenError";
  }
}
