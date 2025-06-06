/**
 * DTO for creating a new room
 */
export interface CreateRoomDTO {
  roomNumber: string;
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
  roomNumber: string;
  type: string;
  capacity: number;
  status: string;
}
