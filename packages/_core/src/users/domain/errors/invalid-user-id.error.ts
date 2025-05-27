import { ValidationError } from "../../../common/validation/validation-error.ts";

export class InvalidUserIdError extends ValidationError {
  constructor(message = "Invalid UUID format") {
    super({ field: "userId", message, code: "invalid_user_id" });
    this.name = "InvalidUserIdError";
  }
}
