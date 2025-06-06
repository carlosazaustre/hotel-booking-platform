import type { ValidationError } from "../../../_shared/validation/validation-error";
import type { Room } from "../../domain/entities/room";
import type { RoomRepository } from "../../domain/repositories/room-repository";
import { RoomId } from "../../domain/value-objects/room-id";
import type { GetRoomByIdDTO, GetRoomByIdResultDTO } from "../dtos/get-room-by-id.dto";
import { RoomNotFoundError } from "../errors/application-room.error";

/**
 * Use case for retrieving a room by its ID.
 *
 * This use case allows both authenticated and anonymous users to retrieve
 * detailed information about a specific room, including its current availability status.
 * It's optimized for frequent queries and doesn't require authentication.
 */
export class GetRoomByIdUseCase {
  constructor(private readonly roomRepository: RoomRepository) {}

  /**
   * Executes the use case to get a room by ID.
   * Validates the room ID and fetches the corresponding room from the repository.
   * @param dto - Data transfer object containing the room ID
   * @returns The result DTO with room details on success or a ValidationError on failure
   */
  async execute(dto: GetRoomByIdDTO): Promise<GetRoomByIdResultDTO | ValidationError> {
    try {
      // 1. Validate room ID
      const roomIdResult = RoomId.generate(dto.roomId);
      if (roomIdResult.isLeft()) {
        return roomIdResult.getLeft();
      }
      const roomId = roomIdResult.getRight();

      // 2. Fetch room from repository
      const room = await this.roomRepository.findById(roomId);
      if (!room) {
        return new RoomNotFoundError(dto.roomId);
      }

      // 3. Map room entity to result DTO
      return this.mapToResultDTO(room);
    } catch (error) {
      // Handle any unexpected repository errors
      return this.handleRepositoryError(error);
    }
  }

  /**
   * Maps the Room entity to the GetRoomByIdResultDTO.
   * @param room - The Room entity
   * @returns The result DTO with all room information including availability status
   */
  private mapToResultDTO(room: Room): GetRoomByIdResultDTO {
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
  private handleRepositoryError(error: unknown): ValidationError {
    const errorMessage = error instanceof Error ? error.message : "Unknown repository error";
    return {
      field: "repository",
      message: `Room repository error: ${errorMessage}`,
      code: "room_repository_error",
    } as ValidationError;
  }
}
