import { ValidationError } from "../../../_shared/validation/validation-error";

export class BookingStatusRequiredError extends ValidationError {
  constructor(message = "Booking status is required") {
    super({ field: "status", message, code: "required" });
    this.name = "BookingStatusRequiredError";
  }
}

export class InvalidBookingStatusError extends ValidationError {
  constructor(message = "Invalid booking status") {
    super({ field: "status", message, code: "invalid_status" });
    this.name = "InvalidBookingStatusError";
  }
}
