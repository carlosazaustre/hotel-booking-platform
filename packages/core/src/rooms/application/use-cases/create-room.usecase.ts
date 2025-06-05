import type { ValidationError } from "../../../_shared/validation/validation-error";
import { Money, type MoneyCurrencyValue } from "../../../_shared/value-objects/money";
import { Room } from "../../domain/entities/room";
import type { RoomRepository } from "../../domain/repositories/room-repository";
import { Capacity } from "../../domain/value-objects/capacity";
import { RoomNumber } from "../../domain/value-objects/room-number";
import { RoomType } from "../../domain/value-objects/room-type";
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

  async execute(dto: CreateRoomDTO): Promise<CreateRoomResultDTO | ValidationError> {
    try {
      // 1. Validate user authorization
      const authorizationError = this.validateUserAuthorization(dto.userRole);
      if (authorizationError) {
        return authorizationError;
      }

      // 2. Create and validate value objects
      const valueObjectsResult = this.createValueObjects(dto);
      if ("field" in valueObjectsResult) {
        return valueObjectsResult;
      }
      const { roomNumber, roomType, capacity, price } = valueObjectsResult;

      // 3. Check room number uniqueness
      const uniquenessError = await this.validateRoomNumberUniqueness(roomNumber, dto.number);
      if (uniquenessError) {
        return uniquenessError;
      }

      // 4. Create and persist the room
      const roomResult = await this.createAndPersistRoom({ roomNumber, roomType, capacity, price });
      if ("field" in roomResult) {
        return roomResult;
      }

      // 5. Return success result
      return this.createSuccessResult(roomResult);
    } catch (error) {
      return this.handleRepositoryError(error);
    }
  }

  private validateUserAuthorization(userRole: string): UnauthorizedRoomCreationError | null {
    if (userRole !== "admin") {
      return new UnauthorizedRoomCreationError();
    }
    return null;
  }

  private createValueObjects(
    dto: CreateRoomDTO,
  ): { roomNumber: RoomNumber; roomType: RoomType; capacity: Capacity; price: Money } | ValidationError {
    const roomNumberResult = RoomNumber.create(dto.number);
    if (roomNumberResult.isLeft()) {
      return roomNumberResult.getLeft();
    }
    const roomNumber = roomNumberResult.getRight();

    const roomTypeResult = RoomType.create(dto.type);
    if (roomTypeResult.isLeft()) {
      return roomTypeResult.getLeft();
    }
    const roomType = roomTypeResult.getRight();

    const capacityResult = Capacity.create(dto.capacity);
    if (capacityResult.isLeft()) {
      return capacityResult.getLeft();
    }
    const capacity = capacityResult.getRight();

    const priceResult = Money.create({
      amount: dto.priceAmount,
      currency: dto.priceCurrency as MoneyCurrencyValue,
    });
    if (priceResult.isLeft()) {
      return priceResult.getLeft();
    }
    const price = priceResult.getRight();

    return { roomNumber, roomType, capacity, price };
  }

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

  private async createAndPersistRoom(valueObjects: {
    roomNumber: RoomNumber;
    roomType: RoomType;
    capacity: Capacity;
    price: Money;
  }): Promise<Room | ValidationError> {
    const { roomNumber, roomType, capacity, price } = valueObjects;

    // Create room entity (this will validate capacity consistency)
    const roomResult = Room.create({
      number: roomNumber,
      type: roomType,
      price: price,
      capacity: capacity,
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

  private createSuccessResult(room: Room): CreateRoomResultDTO {
    return {
      roomId: room.id.value,
      number: room.number.value,
      type: room.type.value,
      capacity: room.capacity.value,
      status: room.status.value,
    };
  }

  private handleRepositoryError(error: unknown): RoomRepositoryError {
    const errorMessage = error instanceof Error ? error.message : "Unknown repository error";
    return new RoomRepositoryError(errorMessage);
  }
}
