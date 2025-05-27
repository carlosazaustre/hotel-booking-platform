import { ValidationError } from "../../../common/validation/validation-error.ts";

export class InvalidPasswordError extends ValidationError {
  constructor(message = "Password does not meet complexity requirements") {
    super({ field: "password", message, code: "invalid_password" });
    this.name = "InvalidPasswordError";
  }
}
