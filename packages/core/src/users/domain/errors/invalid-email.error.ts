import { ValidationError } from "../../../_shared/validation/validation-error";

export class InvalidEmailError extends ValidationError {
  constructor(message = "Invalid email format") {
    super({ field: "email", message, code: "invalid_email" });
    this.name = "InvalidEmailError";
  }
}

export class EmailRequiredError extends ValidationError {
  constructor(message = "Email is required") {
    super({ field: "email", message, code: "required" });
    this.name = "EmailRequiredError";
  }
}
