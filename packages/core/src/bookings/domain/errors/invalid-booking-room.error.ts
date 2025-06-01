import { ValidationError } from "../../../_shared/validation/validation-error";

export class InvalidBookingRoomError extends ValidationError {
  constructor(message = "Room already added to the booking") {
    super({ field: "room", message, code: "invalid_booking_room" });
    this.name = "InvalidBookingRoomError";
  }
}

export class BookingRoomNotFoundError extends ValidationError {
  constructor(message = "Room not found in the booking") {
    super({ field: "room", message, code: "booking_room_not_found" });
    this.name = "BookingRoomNotFoundError";
  }
}
