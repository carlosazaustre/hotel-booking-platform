import { ValidationError } from "@/shared/validation/validation-error";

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

export class UnauthorizedRoomDeletionError extends ValidationError {
  constructor() {
    super({
      field: "userRole",
      message: "Only administrators can delete rooms",
      code: "unauthorized_room_deletion",
    });
    this.name = "UnauthorizedRoomDeletionError";
  }
}

export class RoomNotFoundError extends ValidationError {
  constructor(roomId: string) {
    super({
      field: "roomId",
      message: `Room with ID ${roomId} not found`,
      code: "room_not_found",
    });
    this.name = "RoomNotFoundError";
  }
}

export class RoomNotFoundByRoomNumberError extends ValidationError {
  constructor(roomNumber: string) {
    super({
      field: "number",
      message: `Room with number ${roomNumber} not found`,
      code: "room_not_found_by_number",
    });
    this.name = "RoomNotFoundByRoomNumberError";
  }
}

export class RoomOccupiedError extends ValidationError {
  constructor(roomId: string) {
    super({
      field: "roomId",
      message: `Room ${roomId} is currently occupied and cannot be deleted`,
      code: "room_occupied",
    });
    this.name = "RoomOccupiedError";
  }
}

export class RoomHasActiveBookingsError extends ValidationError {
  constructor(roomId: string) {
    super({
      field: "roomId",
      message: `Room ${roomId} has active or future bookings and cannot be deleted`,
      code: "room_has_active_bookings",
    });
    this.name = "RoomHasActiveBookingsError";
  }
}

export class UnauthorizedRoomUpdateError extends ValidationError {
  constructor() {
    super({
      field: "userRole",
      message: "Only administrators can update rooms",
      code: "unauthorized_room_update",
    });
    this.name = "UnauthorizedRoomUpdateError";
  }
}

export class RoomCannotBeUpdatedWhileOccupiedError extends ValidationError {
  constructor(roomId: string) {
    super({
      field: "roomId",
      message: `Room ${roomId} is currently occupied and cannot be updated`,
      code: "room_cannot_be_updated_while_occupied",
    });
    this.name = "RoomCannotBeUpdatedWhileOccupiedError";
  }
}
