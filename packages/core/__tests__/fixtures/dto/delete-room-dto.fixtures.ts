import type { DeleteRoomDTO } from "../../../src/rooms/application/dtos/delete-room.dto";

// Test data builders
interface DeleteRoomDTOOverrides {
  roomId?: string;
  userRole?: string;
}

export function givenValidDeleteRoomDTO(overrides: DeleteRoomDTOOverrides = {}): DeleteRoomDTO {
  return {
    roomId: overrides.roomId ?? "550e8400-e29b-41d4-a716-446655440000",
    userRole: overrides.userRole ?? "admin",
  };
}
