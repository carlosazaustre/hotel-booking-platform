/**
 * DTO for updating an existing room
 */
export interface UpdateRoomDTO {
  roomId: string; // Room ID to update (immutable)
  type?: string; // Optional - room type (single, double, suite, etc.)
  priceAmount?: number; // Optional - new price amount
  priceCurrency?: string; // Optional - price currency (defaults to existing if not provided)
  capacity?: number; // Optional - new capacity
  userRole: string; // Used for authorization
}

/**
 * DTO for the result of updating a room
 */
export interface UpdateRoomResultDTO {
  roomId: string;
  roomNumber: string;
  type: string;
  priceAmount: number;
  priceCurrency: string;
  capacity: number;
  status: string;
}
