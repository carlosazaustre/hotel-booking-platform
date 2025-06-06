import type { ValidationError } from "../../../_shared/validation/validation-error";
import type { Room } from "../../domain/entities/room";
import type { RoomRepository } from "../../domain/repositories/room-repository";
import { RoomNumber } from "../../domain/value-objects/room-number";
import type { GetRoomByNumberDTO, GetRoomByNumberResultDTO } from "../dtos/get-room-by-number.dto";
import { RoomNotFoundByNumberError } from "../errors/application-room.error";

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
  async execute(dto: GetRoomByNumberDTO): Promise<GetRoomByNumberResultDTO | ValidationError> {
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
      return this.mapToResultDTO(room);
    } catch (error) {
      // Handle any unexpected repository errors
      return this.handleRepositoryError(error);
    }
  }

  /**
   * Maps the Room entity to the GetRoomByNumberResultDTO.
   * @param room - The Room entity
   * @returns The result DTO with all room information including availability status
   */
  private mapToResultDTO(room: Room): GetRoomByNumberResultDTO {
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
