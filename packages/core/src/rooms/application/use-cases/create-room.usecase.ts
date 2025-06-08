import type { ValidationError } from "@/shared/validation/validation-error";
import { Room } from "../../domain/entities/room";
import type { RoomRepository } from "../../domain/repositories/room-repository";
import { RoomNumber } from "../../domain/value-objects/room-number";
import type { CreateRoomDTO, CreateRoomResultDTO } from "../dtos/create-room.dto";
import {
  RoomNumberAlreadyExistsError,
  RoomRepositoryError,
  UnauthorizedRoomCreationError,
} from "../errors/application-room.error";

/**
 * Use case for creating new rooms in the hotel system.
 * Only administrators can create rooms.
 */
export class CreateRoomUseCase {
  constructor(private readonly roomRepository: RoomRepository) {}

  /**
   * Executes the use case to create a new room.
   * Validates user authorization, creates the room from primitives, checks uniqueness, and persists the room.
   * @param dto - Data transfer object containing room creation data
   * @returns The result DTO on success or a ValidationError on failure
   */
  async execute(dto: CreateRoomDTO): Promise<CreateRoomResultDTO | ValidationError> {
    try {
      // 1. Validate user authorization
      const authorizationError = this.validateUserAuthorization(dto.userRole);
      if (authorizationError) {
        return authorizationError;
      }

      // 2. Create room entity from primitives (this validates all value objects)
      const roomResult = Room.createFromPrimitives({
        number: dto.roomNumber,
        type: dto.type,
        priceAmount: dto.priceAmount,
        priceCurrency: dto.priceCurrency,
        capacity: dto.capacity,
        // status defaults to available
      });

      if (roomResult.isLeft()) {
        return roomResult.getLeft();
      }
      const room = roomResult.getRight();

      // 3. Check room number uniqueness now that we know the room number is valid
      const uniquenessError = await this.validateRoomNumberUniqueness(room.number);
      if (uniquenessError) {
        return uniquenessError;
      }

      // 4. Mark room as created (emits RoomCreatedEvent) and persist
      room.markAsCreated();
      await this.roomRepository.save(room);

      // 5. Return success result
      return this.createSuccessResult(room);
    } catch (error) {
      return this.handleRepositoryError(error);
    }
  }

  /**
   * Validates if the user has authorization to create a room.
   * @param userRole - The role of the user attempting to create the room
   * @returns An UnauthorizedRoomCreationError if unauthorized, otherwise null
   */
  private validateUserAuthorization(userRole: string): UnauthorizedRoomCreationError | null {
    if (userRole !== "admin") {
      return new UnauthorizedRoomCreationError();
    }
    return null;
  }


  /**
   * Checks if the room number is unique in the repository.
   * @param roomNumber - The RoomNumber value object 
   * @returns A RoomNumberAlreadyExistsError if duplicate, otherwise null
   */
  private async validateRoomNumberUniqueness(
    roomNumber: RoomNumber,
  ): Promise<RoomNumberAlreadyExistsError | null> {
    const existingRoom = await this.roomRepository.findByNumber(roomNumber);
    if (existingRoom) {
      return new RoomNumberAlreadyExistsError(roomNumber.value);
    }
    return null;
  }



  /**
   * Maps the Room entity to the CreateRoomResultDTO.
   * @param room - The Room entity
   * @returns The result DTO for the created room
   */
  private createSuccessResult(room: Room): CreateRoomResultDTO {
    return {
      roomId: room.id.value,
      roomNumber: room.number.value,
      type: room.type.value,
      capacity: room.capacity.value,
      status: room.status.value,
    };
  }

  /**
   * Handles repository errors and maps them to a RoomRepositoryError.
   * @param error - The error thrown during repository operations
   * @returns A RoomRepositoryError with the error message
   */
  private handleRepositoryError(error: unknown): RoomRepositoryError {
    const errorMessage = error instanceof Error ? error.message : "Unknown repository error";
    return new RoomRepositoryError(errorMessage);
  }
}
