import type { ValidationError } from "../../../_shared/validation/validation-error";
import type { RoomRepository } from "../../domain/repositories/room-repository";
import { RoomId } from "../../domain/value-objects/room-id";
import type { RoomResultDTO } from "../dtos/room-result.dto";
import { RoomNotFoundError, RoomRepositoryError } from "../errors/application-room.error";
import { mapRoomToResultDTO } from "../mappers/room.mappers";

/**
 * DTO for getting a room by ID
 */
interface GetRoomByIdDTO {
  roomId: string;
}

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
  async execute(dto: GetRoomByIdDTO): Promise<RoomResultDTO | ValidationError> {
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
      return mapRoomToResultDTO(room);
    } catch (error) {
      // Handle any unexpected repository errors
      const errorMessage = error instanceof Error ? error.message : "Unknown repository error";
      return new RoomRepositoryError(errorMessage);
    }
  }
}
