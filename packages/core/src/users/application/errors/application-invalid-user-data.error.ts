import { ValidationError } from "../../../_shared/validation/validation-error";

export class ApplicationInvalidUserDataError extends ValidationError {
  private readonly errors: ValidationError[];

  constructor(errors: ValidationError[]) {
    super({
      field: "user",
      message: "Invalid user data provided.",
      code: "application.invalid.user.data",
    });
    this.name = "ApplicationInvalidUserDataError";
    this.errors = errors;
  }
}
