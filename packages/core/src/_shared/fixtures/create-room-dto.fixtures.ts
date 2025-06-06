import type { CreateRoomDTO } from "../../rooms/application/dtos/create-room.dto";

// Test data builders
interface CreateRoomDTOOverrides {
  number?: string;
  type?: string;
  priceAmount?: number;
  priceCurrency?: string;
  capacity?: number;
  userRole?: string;
}

export function givenValidCreateRoomDTO(overrides: CreateRoomDTOOverrides = {}): CreateRoomDTO {
  return {
    number: overrides.number ?? "101",
    type: overrides.type ?? "single",
    priceAmount: overrides.priceAmount ?? 99.99,
    priceCurrency: overrides.priceCurrency ?? "USD",
    capacity: overrides.capacity ?? 2,
    userRole: overrides.userRole ?? "admin",
  };
}
