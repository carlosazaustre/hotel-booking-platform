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
      // 1. Validate user authorization - only admins can create rooms
      if (dto.userRole !== "admin") {
        return new UnauthorizedRoomCreationError();
      }

      // 2. Create and validate value objects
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

      // 3. Check room number uniqueness
      const existingRoom = await this.roomRepository.findByNumber(roomNumber);
      if (existingRoom) {
        return new RoomNumberAlreadyExistsError(dto.number);
      }

      // 4. Create room entity (this will validate capacity consistency and emit RoomCreatedEvent)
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

      // 5. Mark room as created (emits RoomCreatedEvent)
      room.markAsCreated();

      // 6. Persist the room
      await this.roomRepository.save(room);

      // 7. Return success result
      return {
        roomId: room.id.value,
        number: room.number.value,
        type: room.type.value,
        capacity: room.capacity.value,
        status: room.status.value,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown repository error";
      return new RoomRepositoryError(errorMessage);
    }
  }
}
