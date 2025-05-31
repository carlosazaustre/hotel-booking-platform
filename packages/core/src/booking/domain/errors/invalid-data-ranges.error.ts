import { ValidationError } from "../../../_shared/validation/validation-error";

export class InvalidDateRangeError extends ValidationError {
  constructor(message = "Check-in date must be before check-out date") {
    super({ field: "dateRange", message, code: "invalid_date_range" });
    this.name = "InvalidDateRangeError";
  }
}
