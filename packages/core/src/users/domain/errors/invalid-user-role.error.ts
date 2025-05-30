import { ValidationError } from "../../../_shared/validation/validation-error";

export class InvalidUserRoleError extends ValidationError {
  constructor(message = "Invalid user role") {
    super({ field: "role", message, code: "invalid_role" });
    this.name = "InvalidUserRoleError";
  }
}
