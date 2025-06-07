import type { RoomResultDTO } from "./room-result.dto";

/**
 * Response DTO for paginated list of rooms.
 *
 * Contains the room results along with pagination metadata.
 *
 * @example
 * ```typescript
 * const response: RoomListResponseDTO = {
 *   rooms: [
 *     {
 *       roomId: "room-123",
 *       roomNumber: "101",
 *       type: "single",
 *       capacity: 2,
 *       priceAmount: 99.99,
 *       priceCurrency: "USD",
 *       status: "available",
 *       isAvailable: true
 *     }
 *   ],
 *   pagination: {
 *     page: 1,
 *     size: 10,
 *     total: 25,
 *     totalPages: 3,
 *     hasNext: true,
 *     hasPrevious: false
 *   }
 * };
 * ```
 */
export interface RoomListResponseDTO {
  /** Array of room results */
  rooms: RoomResultDTO[];
  /** Pagination metadata */
  pagination: PaginationMetadata;
}

/**
 * Pagination metadata for the room list response.
 */
export interface PaginationMetadata {
  /** Current page number (1-based) */
  page: number;
  /** Number of items per page */
  size: number;
  /** Total number of items across all pages */
  total: number;
  /** Total number of pages */
  totalPages: number;
  /** Whether there is a next page */
  hasNext: boolean;
  /** Whether there is a previous page */
  hasPrevious: boolean;
}
