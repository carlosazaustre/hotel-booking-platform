import { ValidationError } from "../../../_shared/validation/validation-error";

export class RoomNumberRequiredError extends ValidationError {
  constructor(message = "Room number is required") {
    super({ field: "roomNumber", message, code: "required" });
    this.name = "RoomNumberRequiredError";
  }
}

export class InvalidRoomNumberFormatError extends ValidationError {
  constructor(message = "Invalid room number format") {
    super({ field: "roomNumber", message, code: "invalid_format" });
    this.name = "InvalidRoomNumberFormatError";
  }
}
