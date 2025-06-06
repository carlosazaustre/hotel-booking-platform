/**
 * DTO for getting a room by number
 */
export interface GetRoomByNumberDTO {
  number: string;
}

/**
 * DTO for the result of getting a room by number
 */
export interface GetRoomByNumberResultDTO {
  roomId: string;
  number: string;
  type: string;
  capacity: number;
  priceAmount: number;
  priceCurrency: string;
  status: string;
  isAvailable: boolean;
}
