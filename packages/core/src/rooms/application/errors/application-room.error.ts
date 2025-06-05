import { ValidationError } from "../../../_shared/validation/validation-error";

export class RoomNumberAlreadyExistsError extends ValidationError {
  constructor(roomNumber: string) {
    super({
      field: "number",
      message: `Room number ${roomNumber} already exists`,
      code: "room_number_already_exists",
    });
    this.name = "RoomNumberAlreadyExistsError";
  }
}

export class UnauthorizedRoomCreationError extends ValidationError {
  constructor() {
    super({
      field: "userRole",
      message: "Only administrators can create rooms",
      code: "unauthorized_room_creation",
    });
    this.name = "UnauthorizedRoomCreationError";
  }
}

export class RoomRepositoryError extends ValidationError {
  constructor(message: string) {
    super({
      field: "repository",
      message: `Room repository error: ${message}`,
      code: "room_repository_error",
    });
    this.name = "RoomRepositoryError";
  }
}
