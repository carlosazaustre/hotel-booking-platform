import { ValidationError } from "../../../common/validation/validation-error.ts";

export class InvalidUserRoleError extends ValidationError {
  constructor(message = "Invalid user role") {
    super({ field: "role", message, code: "invalid_role" });
    this.name = "InvalidUserRoleError";
  }
}
