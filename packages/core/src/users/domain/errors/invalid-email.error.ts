import { ValidationError } from "../../../_shared/validation/validation-error";

/**
 * Error thrown when an email address has an invalid format.
 */
export class InvalidEmailError extends ValidationError {
  constructor(message = "Invalid email format") {
    super({ field: "email", message, code: "invalid_email" });
    this.name = "InvalidEmailError";
  }
}

/**
 * Error thrown when an email address is required but not provided.
 */
export class EmailRequiredError extends ValidationError {
  constructor(message = "Email is required") {
    super({ field: "email", message, code: "required" });
    this.name = "EmailRequiredError";
  }
}
