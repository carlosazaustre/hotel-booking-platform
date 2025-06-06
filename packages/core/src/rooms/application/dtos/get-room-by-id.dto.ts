/**
 * DTO for getting a room by ID
 */
export interface GetRoomByIdDTO {
  roomId: string;
}

/**
 * DTO for the result of getting a room by ID
 */
export interface GetRoomByIdResultDTO {
  roomId: string;
  number: string;
  type: string;
  capacity: number;
  priceAmount: number;
  priceCurrency: string;
  status: string;
  isAvailable: boolean;
}
