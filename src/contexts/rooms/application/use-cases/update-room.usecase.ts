import type { ValidationError } from "@/shared/validation/validation-error";
import type { Room } from "../../domain/entities/room";
import type { RoomRepository } from "../../domain/repositories/room-repository";
import { RoomId } from "../../domain/value-objects/room-id";
import type { UpdateRoomDTO, UpdateRoomResultDTO } from "../dtos/update-room.dto";
import {
  RoomCannotBeUpdatedWhileOccupiedError,
  RoomNotFoundError,
  RoomRepositoryError,
  UnauthorizedRoomUpdateError,
} from "../errors/application-room.error";

/**
 * Use case for updating existing rooms in the hotel system.
 * Only administrators can update rooms.
 * Validates that the room exists, is not occupied, and applies updates.
 */
export class UpdateRoomUseCase {
  constructor(private readonly roomRepository: RoomRepository) {}

  /**
   * Executes the use case to update an existing room.
   * Validates user authorization, room existence, room status, and applies updates.
   * @param dto - Data transfer object containing room update data
   * @returns The result DTO on success or a ValidationError on failure
   */
  async execute(dto: UpdateRoomDTO): Promise<UpdateRoomResultDTO | ValidationError> {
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

      // 4. Validate room is not occupied (cannot update occupied rooms)
      if (room.status.isOccupied()) {
        return new RoomCannotBeUpdatedWhileOccupiedError(dto.roomId);
      }

      // 5. Check if there are any updates to apply
      if (!this.hasUpdates(dto)) {
        // No updates provided, return current room state
        return this.createSuccessResult(room);
      }

      // 6. Apply updates to the room
      const updateResult = room.update({
        type: dto.type,
        priceAmount: dto.priceAmount,
        priceCurrency: dto.priceCurrency,
        capacity: dto.capacity,
      });

      if (updateResult.isLeft()) {
        return updateResult.getLeft();
      }

      const updatedRoom = updateResult.getRight();

      // 7. Persist the updated room
      await this.roomRepository.save(updatedRoom);

      // 8. Return success result
      return this.createSuccessResult(updatedRoom);
    } catch (error) {
      return this.handleRepositoryError(error);
    }
  }

  /**
   * Validates if the user has authorization to update a room.
   * @param userRole - The role of the user attempting to update the room
   * @returns An UnauthorizedRoomUpdateError if unauthorized, otherwise null
   */
  private validateUserAuthorization(userRole: string): UnauthorizedRoomUpdateError | null {
    if (userRole !== "admin") {
      return new UnauthorizedRoomUpdateError();
    }
    return null;
  }

  /**
   * Checks if the DTO contains any updates to apply.
   * @param dto - The update DTO
   * @returns True if there are updates, false otherwise
   */
  private hasUpdates(dto: UpdateRoomDTO): boolean {
    return (
      dto.type !== undefined ||
      dto.priceAmount !== undefined ||
      dto.priceCurrency !== undefined ||
      dto.capacity !== undefined
    );
  }

  /**
   * Creates a success result DTO from a room entity.
   * @param room - The room entity
   * @returns The success result DTO
   */
  private createSuccessResult(room: Room): UpdateRoomResultDTO {
    return {
      roomId: room.id.value,
      roomNumber: room.number.value,
      type: room.type.value,
      priceAmount: room.price.amount,
      priceCurrency: room.price.currency,
      capacity: room.capacity.value,
      status: room.status.value,
    };
  }

  /**
   * Handles repository errors and converts them to application errors.
   * @param error - The error thrown by the repository
   * @returns A RoomRepositoryError
   */
  private handleRepositoryError(error: unknown): RoomRepositoryError {
    const errorMessage = error instanceof Error ? error.message : "Unknown repository error";
    return new RoomRepositoryError(errorMessage);
  }
}
