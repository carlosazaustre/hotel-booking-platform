import type { Room } from "../../domain/entities/room";
import type { RoomResultDTO } from "../dtos/room-result.dto";

/**
 * Maps a Room entity to a RoomResultDTO.
 * @param room - The Room entity to map
 * @returns The mapped RoomResultDTO with all room information including availability status
 */
export function mapRoomFromDomainToResultDTO(room: Room): RoomResultDTO {
  return {
    roomId: room.id.value,
    roomNumber: room.number.value,
    type: room.type.value,
    capacity: room.capacity.value,
    priceAmount: room.price.amount,
    priceCurrency: room.price.currency,
    status: room.status.value,
    isAvailable: room.isAvailable(),
  };
}
