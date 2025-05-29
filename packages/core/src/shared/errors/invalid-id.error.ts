import { ValidationError } from "../validation/validation-error";

export class InvalidIdError extends ValidationError {
  constructor(type: string) {
    super({
      field: "id",
      message: `Invalid ${type} id format`,
      code: `invalid_${type}_id`,
    });
    this.name = "InvalidIdError";
  }
}
