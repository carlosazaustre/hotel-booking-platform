import { ValidationError } from "../../../_shared/validation/validation-error";

export class InvalidBookingError extends ValidationError {
  constructor(message: string, code?: string) {
    super({ field: "booking", message });
    this.name = "InvalidBookingError";
  }
}

export class BookingEmptyRooms extends InvalidBookingError {
  constructor() {
    super("At least one room must be booked.", "empty_rooms");
    this.name = "BookingEmptyRooms";
  }
}

export class BookingPriceError extends InvalidBookingError {
  constructor() {
    super("Total price must be a positive number.", "invalid_price");
    this.name = "BookingPriceError";
  }
}
