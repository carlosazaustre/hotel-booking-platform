import type { RoomResultDTO } from "./room-result.dto";

/**
 * DTO for getting a room by number
 */
export interface GetRoomByNumberDTO {
  number: string;
}

/**
 * DTO for the result of getting a room by number
 */
export type GetRoomByNumberResultDTO = RoomResultDTO;
