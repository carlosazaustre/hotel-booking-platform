import type { CreateRoomDTO } from "../../../src/rooms/application/dtos/create-room.dto";

// Test data builders
interface CreateRoomDTOOverrides {
  roomNumber?: string;
  type?: string;
  priceAmount?: number;
  priceCurrency?: string;
  capacity?: number;
  userRole?: string;
}

export function givenValidCreateRoomDTO(overrides: CreateRoomDTOOverrides = {}): CreateRoomDTO {
  return {
    roomNumber: overrides.roomNumber ?? "101",
    type: overrides.type ?? "single",
    priceAmount: overrides.priceAmount ?? 99.99,
    priceCurrency: overrides.priceCurrency ?? "USD",
    capacity: overrides.capacity ?? 2,
    userRole: overrides.userRole ?? "admin",
  };
}
