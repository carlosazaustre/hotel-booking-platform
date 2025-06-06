/**
 * Shared DTO for room query results.
 * Used by multiple use cases that return room information.
 */
export interface RoomResultDTO {
  roomId: string;
  roomNumber: string;
  type: string;
  capacity: number;
  priceAmount: number;
  priceCurrency: string;
  status: string;
  isAvailable: boolean;
}
