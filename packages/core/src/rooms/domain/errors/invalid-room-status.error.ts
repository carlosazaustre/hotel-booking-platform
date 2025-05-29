import { ValidationError } from "../../../shared/validation/validation-error";

export class InvalidRoomStatusError extends ValidationError {
  constructor(message = "Invalid room status") {
    super({ field: "status", message, code: "invalid_status" });
    this.name = "InvalidRoomStatusError";
  }
}
