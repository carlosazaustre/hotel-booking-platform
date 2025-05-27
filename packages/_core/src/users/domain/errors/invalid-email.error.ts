import { ValidationError } from "../../../common/validation/validation-error.ts";

export class InvaldEmailError extends ValidationError {
  constructor(message = "Invalid email format") {
    super({ field: "email", message, code: "invalid_email" });
    this.name = "InvaldEmailError";
  }
}

export class EmailRequiredError extends ValidationError {
  constructor(message = "Email is required") {
    super({ field: "email", message, code: "required" });
    this.name = "EmailRequiredError";
  }
}
