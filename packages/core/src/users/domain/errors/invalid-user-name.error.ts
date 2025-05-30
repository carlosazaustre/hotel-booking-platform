import { ValidationError } from "../../../_shared/validation/validation-error";

export class InvalidUserNameError extends ValidationError {
  constructor(message = "User name cannot be empty") {
    super({ field: "userName", message, code: "required" });
    this.name = "InvalidUserNameError";
  }
}
