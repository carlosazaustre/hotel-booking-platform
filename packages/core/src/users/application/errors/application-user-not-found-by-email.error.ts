import { ValidationError } from "@/shared/validation/validation-error";

export class ApplicationUserNotFoundByEmailError extends ValidationError {
  constructor(email: string) {
    super({ field: "email", message: `User with email ${email} not found.` });
    this.name = "ApplicationUserNotFoundByEmailError";
  }
}
