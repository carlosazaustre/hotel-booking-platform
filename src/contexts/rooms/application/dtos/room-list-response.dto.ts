import type { RoomResultDTO } from "./room-result.dto";

/**
 * Response DTO for paginated room listing results.
 *
 * Contains the list of rooms matching the filters and pagination metadata.
 * Used by the ListRoomsUseCase to return structured results.
 *
 * @example
 * ```typescript
 * const response: RoomListResponseDTO = {
 *   rooms: [
 *     {
 *       roomId: "room-123",
 *       roomNumber: "101",
 *       type: "double",
 *       capacity: 2,
 *       priceAmount: 99.99,
 *       priceCurrency: "USD",
 *       status: "available",
 *       isAvailable: true
 *     }
 *   ],
 *   pagination: {
 *     page: 1,
 *     limit: 10,
 *     total: 25,
 *     totalPages: 3
 *   }
 * };
 * ```
 */
export interface RoomListResponseDTO {
  /** Array of rooms matching the search criteria */
  rooms: RoomResultDTO[];
  /** Pagination metadata */
  pagination: {
    /** Current page number (1-based) */
    page: number;
    /** Number of items per page */
    limit: number;
    /** Total number of rooms matching the filters */
    total: number;
    /** Total number of pages */
    totalPages: number;
  };
}
