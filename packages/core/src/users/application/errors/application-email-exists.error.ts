import { ValidationError } from "../../../_shared/validation/validation-error";

export class ApplicationEmailExistsError extends ValidationError {
  constructor(email: string) {
    super({
      field: "email",
      message: `User with email ${email} already exists.`,
      code: "application.email.exists",
    });
    this.name = "ApplicationEmailExistsError";
  }
}
