import type { UpdateRoomDTO } from "@/rooms/application/dtos/update-room.dto";

// Test data builders
interface UpdateRoomDTOOverrides {
  roomId?: string;
  type?: string;
  priceAmount?: number;
  priceCurrency?: string;
  capacity?: number;
  userRole?: string;
}

export function givenValidUpdateRoomDTO(overrides: UpdateRoomDTOOverrides = {}): UpdateRoomDTO {
  return {
    roomId: overrides.roomId ?? "550e8400-e29b-41d4-a716-446655440000",
    type: overrides.hasOwnProperty('type') ? overrides.type : "double",
    priceAmount: overrides.hasOwnProperty('priceAmount') ? overrides.priceAmount : 149.99,
    priceCurrency: overrides.hasOwnProperty('priceCurrency') ? overrides.priceCurrency : "USD",
    capacity: overrides.hasOwnProperty('capacity') ? overrides.capacity : 3,
    userRole: overrides.userRole ?? "admin",
  };
}