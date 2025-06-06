import type { ValidationError } from "../../../_shared/validation/validation-error";
import type { BookingRepository } from "../../../bookings/domain/repositories/BookingRepository";
import { RoomDeletedEvent } from "../../domain/events/room-deleted.event";
import type { RoomRepository } from "../../domain/repositories/room-repository";
import { RoomId } from "../../domain/value-objects/room-id";
import type { DeleteRoomDTO, DeleteRoomResultDTO } from "../dtos/delete-room.dto";
import {
  RoomHasActiveBookingsError,
  RoomNotFoundError,
  RoomOccupiedError,
  RoomRepositoryError,
  UnauthorizedRoomDeletionError,
} from "../errors/application-room.error";

/**
 * Use case for deleting rooms from the hotel system.
 * Only administrators can delete rooms.
 * Validates that the room is not occupied and has no active or future bookings.
 */
export class DeleteRoomUseCase {
  constructor(
    private readonly roomRepository: RoomRepository,
    private readonly bookingRepository: BookingRepository,
  ) {}

  /**
   * Executes the use case to delete a room.
   * Validates user authorization, room existence, room status, and absence of bookings.
   * @param dto - Data transfer object containing room deletion data
   * @returns The result DTO on success or a ValidationError on failure
   */
  async execute(dto: DeleteRoomDTO): Promise<DeleteRoomResultDTO | ValidationError> {
    try {
      // 1. Validate user authorization
      const authorizationError = this.validateUserAuthorization(dto.userRole);
      if (authorizationError) {
        return authorizationError;
      }

      // 2. Create and validate room ID
      const roomIdResult = RoomId.generate(dto.roomId);
      if (roomIdResult.isLeft()) {
        return roomIdResult.getLeft();
      }
      const roomId = roomIdResult.getRight();

      // 3. Check if room exists
      const room = await this.roomRepository.findById(roomId);
      if (!room) {
        return new RoomNotFoundError(dto.roomId);
      }

      // 4. Validate room is not occupied
      if (room.status.isOccupied()) {
        return new RoomOccupiedError(dto.roomId);
      }

      // 5. Check for active or future bookings
      const hasActiveBookings = await this.hasActiveOrFutureBookings(roomId);
      if (hasActiveBookings) {
        return new RoomHasActiveBookingsError(dto.roomId);
      }

      // 6. Delete the room
      const deleteSuccess = await this.roomRepository.deleteById(roomId);
      if (!deleteSuccess) {
        return new RoomRepositoryError("Failed to delete room");
      }

      // 7. Emit domain event
      const _roomDeletedEvent = new RoomDeletedEvent(room.id, room.number);
      // Note: In a real implementation, this would be handled by an event dispatcher
      // For this minimal implementation, we just create the event

      return {
        success: true,
        roomId: room.id.value,
        roomNumber: room.number.value,
      };
    } catch (error) {
      return new RoomRepositoryError((error as Error).message);
    }
  }

  /**
   * Validates if the user has authorization to delete a room.
   * @param userRole - The role of the user attempting to delete the room
   * @returns An UnauthorizedRoomDeletionError if unauthorized, otherwise null
   */
  private validateUserAuthorization(userRole: string): UnauthorizedRoomDeletionError | null {
    if (userRole !== "admin") {
      return new UnauthorizedRoomDeletionError();
    }
    return null;
  }

  /**
   * Checks if the room has any active or future bookings.
   * @param roomId - The room ID to check
   * @returns True if the room has active or future bookings, false otherwise
   */
  private async hasActiveOrFutureBookings(roomId: RoomId): Promise<boolean> {
    try {
      // Get all bookings and filter for this room
      const allBookings = await this.bookingRepository.findAll();
      const currentDate = new Date();

      // Check if any booking contains this room and is not completed/cancelled
      for (const booking of allBookings) {
        // Check if this booking includes the room we're trying to delete
        const hasRoom = booking.roomIds.some((id) => id.equals(roomId));

        if (hasRoom) {
          // Check if booking is active (not cancelled or checked out)
          const status = booking.status.value;
          const isActiveStatus = status !== "cancelled" && status !== "checked_out";

          // Check if booking is current or future
          const bookingEndDate = booking.dateRange.checkOut;
          const isFutureOrCurrent = bookingEndDate >= currentDate;

          if (isActiveStatus && isFutureOrCurrent) {
            return true;
          }
        }
      }

      return false;
    } catch (error) {
      // If we can't check bookings, err on the side of caution
      return true;
    }
  }
}
