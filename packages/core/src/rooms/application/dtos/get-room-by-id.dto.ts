import type { RoomResultDTO } from "./room-result.dto";

/**
 * DTO for getting a room by ID
 */
export interface GetRoomByIdDTO {
  roomId: string;
}

/**
 * DTO for the result of getting a room by ID
 */
export type GetRoomByIdResultDTO = RoomResultDTO;
