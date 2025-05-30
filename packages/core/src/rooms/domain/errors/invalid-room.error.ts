import { ValidationError } from "../../../_shared/validation/validation-error";

export class InconsistentCapacityForTypeError extends ValidationError {
  constructor(type: string, capacity: number) {
    super({
      field: "capacity",
      message: `Capacity ${capacity} is inconsistent with room type ${type}`,
      code: "inconsistent_capacity",
    });
    this.name = "InconsistentCapacityForTypeError";
  }
}
