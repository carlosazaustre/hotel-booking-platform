import type { ValidationError } from "@/shared/validation/validation-error";

/**
 * Error thrown when a room is not found during booking creation.
 */
export class ApplicationRoomNotFoundError implements ValidationError {
  public readonly name = "ApplicationRoomNotFoundError";
  public readonly message: string;

  constructor(roomId: string) {
    this.message = `Room with ID ${roomId} not found`;
  }
}

/**
 * Error thrown when a room is not available for booking.
 */
export class ApplicationRoomNotAvailableError implements ValidationError {
  public readonly name = "ApplicationRoomNotAvailableError";
  public readonly message: string;

  constructor(roomId: string) {
    this.message = `Room with ID ${roomId} is not available for booking`;
  }
}

/**
 * Error thrown when invalid booking data is provided.
 */
export class ApplicationInvalidBookingDataError implements ValidationError {
  public readonly name = "ApplicationInvalidBookingDataError";
  public readonly message: string;

  constructor(errors: ValidationError[]) {
    this.message = `Invalid booking data: ${errors.map((e) => e.message).join(", ")}`;
  }
}

/**
 * Error thrown when no rooms are provided for booking.
 */
export class ApplicationNoRoomsProvidedError implements ValidationError {
  public readonly name = "ApplicationNoRoomsProvidedError";
  public readonly message = "At least one room must be provided for booking";
}

/**
 * Error thrown when user is not found during booking creation.
 */
export class ApplicationUserNotFoundError implements ValidationError {
  public readonly name = "ApplicationUserNotFoundError";
  public readonly message: string;

  constructor(userId: string) {
    this.message = `User with ID ${userId} not found`;
  }
}

/**
 * Error thrown when a booking is not found during confirmation.
 */
export class ApplicationBookingNotFoundError implements ValidationError {
  public readonly name = "ApplicationBookingNotFoundError";
  public readonly message: string;

  constructor(bookingId: string) {
    this.message = `Booking with ID ${bookingId} not found`;
  }
}
