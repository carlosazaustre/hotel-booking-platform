import { ValidationError } from "../../../_shared/validation/validation-error";

export class ApplicationUserNotFoundError extends ValidationError {
  constructor(userId: string) {
    super({ field: "userId", message: `User with ID ${userId} not found.` });
    this.name = "ApplicationUserNotFoundError";
  }
}
