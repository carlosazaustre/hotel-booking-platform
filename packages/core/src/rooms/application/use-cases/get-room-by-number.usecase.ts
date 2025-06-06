import type { ValidationError } from "../../../_shared/validation/validation-error";
import type { RoomRepository } from "../../domain/repositories/room-repository";
import { RoomNumber } from "../../domain/value-objects/room-number";
import type { RoomResultDTO } from "../dtos/room-result.dto";
import { RoomNotFoundByNumberError, RoomRepositoryError } from "../errors/application-room.error";
import { mapRoomToResultDTO } from "../mappers/room.mappers";

/**
 * DTO for getting a room by number
 */
interface GetRoomByNumberDTO {
  number: string;
}

/**
 * Use case for retrieving a room by its number.
 *
 * This use case allows both authenticated and anonymous users to retrieve
 * detailed information about a specific room by its visible number (e.g., "101", "202A"),
 * including its current availability status. It's optimized for front desk operations
 * and doesn't require authentication.
 */
export class GetRoomByNumberUseCase {
  constructor(private readonly roomRepository: RoomRepository) {}

  /**
   * Executes the use case to get a room by number.
   * Validates and normalizes the room number and fetches the corresponding room from the repository.
   * @param dto - Data transfer object containing the room number
   * @returns The result DTO with room details on success or a ValidationError on failure
   */
  async execute(dto: GetRoomByNumberDTO): Promise<RoomResultDTO | ValidationError> {
    try {
      // 1. Validate and normalize room number
      const roomNumberResult = RoomNumber.create(dto.number);
      if (roomNumberResult.isLeft()) {
        return roomNumberResult.getLeft();
      }
      const roomNumber = roomNumberResult.getRight();

      // 2. Fetch room from repository
      const room = await this.roomRepository.findByNumber(roomNumber);
      if (!room) {
        return new RoomNotFoundByNumberError(dto.number);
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
