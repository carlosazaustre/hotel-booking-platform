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
   * Validates user authorization, room number uniqueness, and persists the room.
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

      // 2. Validate room data first (without persisting)
      const roomValidationResult = Room.create({
        number: dto.roomNumber,
        type: dto.type,
        priceAmount: dto.priceAmount,
        priceCurrency: dto.priceCurrency,
        capacity: dto.capacity,
      });

      if (roomValidationResult.isLeft()) {
        return roomValidationResult.getLeft();
      }

      // 3. Check room number uniqueness only after validation passes
      const roomNumberResult = RoomNumber.create(dto.roomNumber);
      if (roomNumberResult.isLeft()) {
        return roomNumberResult.getLeft();
      }
      const roomNumber = roomNumberResult.getRight();

      const uniquenessError = await this.validateRoomNumberUniqueness(roomNumber, dto.roomNumber);
      if (uniquenessError) {
        return uniquenessError;
      }

      // 4. Create and persist the room (we already know it's valid)
      const roomResult = await this.createAndPersistRoom(dto);
      if ("field" in roomResult) {
        return roomResult;
      }

      // 5. Return success result
      return this.createSuccessResult(roomResult as Room);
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
   * @param roomNumberValue - The raw room number value
   * @returns A RoomNumberAlreadyExistsError if duplicate, otherwise null
   */
  private async validateRoomNumberUniqueness(
    roomNumber: RoomNumber,
    roomNumberValue: string,
  ): Promise<RoomNumberAlreadyExistsError | null> {
    const existingRoom = await this.roomRepository.findByNumber(roomNumber);
    if (existingRoom) {
      return new RoomNumberAlreadyExistsError(roomNumberValue);
    }
    return null;
  }

  /**
   * Creates the Room entity and persists it in the repository.
   * @param dto - The DTO containing primitive room data
   * @returns The created Room entity or a ValidationError
   */
  private async createAndPersistRoom(dto: CreateRoomDTO): Promise<Room | ValidationError> {
    // Create room entity directly from primitives (entity will create Value Objects internally)
    const roomResult = Room.create({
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

    // Mark room as created (emits RoomCreatedEvent)
    room.markAsCreated();

    // Persist the room
    await this.roomRepository.save(room);

    return room;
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
