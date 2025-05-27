import { ValidationError } from "../../../common/validation/validation-error.ts";

export class InvalidUserNameError extends ValidationError {
  constructor(message = "User name cannot be empty") {
    super({ field: "userName", message, code: "required" });
    this.name = "InvalidUserNameError";
  }
}
