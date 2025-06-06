import type { ValidationError } from "../../../_shared/validation/validation-error";
import type { Room } from "../../domain/entities/room";
import type { RoomResultDTO } from "../dtos/room-result.dto";

/**
 * Maps a Room entity to a RoomResultDTO.
 * @param room - The Room entity to map
 * @returns The mapped RoomResultDTO with all room information including availability status
 */
export function mapRoomToResultDTO(room: Room): RoomResultDTO {
  return {
    roomId: room.id.value,
    number: room.number.value,
    type: room.type.value,
    capacity: room.capacity.value,
    priceAmount: room.price.amount,
    priceCurrency: room.price.currency,
    status: room.status.value,
    isAvailable: room.isAvailable(),
  };
}

/**
 * Handles repository errors and maps them to a ValidationError.
 * @param error - The error thrown during repository operations
 * @returns A ValidationError with the error message
 */
export function handleRoomRepositoryError(error: unknown): ValidationError {
  const errorMessage = error instanceof Error ? error.message : "Unknown repository error";
  return {
    field: "repository",
    message: `Room repository error: ${errorMessage}`,
    code: "room_repository_error",
  } as ValidationError;
}
