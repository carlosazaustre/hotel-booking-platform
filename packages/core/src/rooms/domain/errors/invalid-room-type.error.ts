import { ValidationError } from "../../../_shared/validation/validation-error";

export class RoomTypeRequiredError extends ValidationError {
  constructor(message = "Room type is required") {
    super({ field: "roomType", message, code: "room_type_required" });
    this.name = "RoomTypeRequiredError";
  }
}

export class InvalidRoomTypeError extends ValidationError {
  constructor(message = "Invalid room type") {
    super({ field: "roomType", message, code: "invalid_room_type" });
    this.name = "InvalidRoomTypeError";
  }
}
