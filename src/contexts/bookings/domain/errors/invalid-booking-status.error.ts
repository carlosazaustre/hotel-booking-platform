import { ValidationError } from "@/shared/validation/validation-error";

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

export class InvalidBookingStatusTransitionError extends ValidationError {
  constructor(from: string, to: string) {
    super({
      field: "status",
      message: `Invalid booking status transition from ${from} to ${to}`,
      code: "invalid_status_transition",
    });
    this.name = "InvalidBookingStatusTransitionError";
  }
}
