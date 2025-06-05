/**
 * DTO for creating a new room
 */
export interface CreateRoomDTO {
  number: string;
  type: string;
  priceAmount: number;
  priceCurrency: string;
  capacity: number;
  userRole: string; // Used for authorization
}

/**
 * DTO for the result of creating a room
 */
export interface CreateRoomResultDTO {
  roomId: string;
  number: string;
  type: string;
  capacity: number;
  status: string;
}
