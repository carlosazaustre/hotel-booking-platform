import { ValidationError } from "../validation/validation-error";

export class InvalidIdTypeError extends ValidationError {
  constructor(type: string) {
    super({
      field: "id_type",
      message: `Invalid id type: ${type}`,
      code: `invalid_id_${type}`,
    });
  }
}
