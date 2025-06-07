/**
 * Data Transfer Object for listing rooms with filters and pagination.
 *
 * Supports filtering by room type, status, price range, and capacity.
 * Includes pagination parameters and sorting options.
 *
 * @example
 * ```typescript
 * const listRoomsDTO: ListRoomsDTO = {
 *   type: "single",
 *   status: "available",
 *   minPrice: 50,
 *   maxPrice: 200,
 *   minCapacity: 2,
 *   page: 1,
 *   size: 10,
 *   sortBy: "price",
 *   sortDirection: "asc"
 * };
 * ```
 */
export interface ListRoomsDTO {
  /** Filter by room type (single, double, suite, etc.) */
  type?: string;
  /** Filter by room status (available, occupied, maintenance) */
  status?: string;
  /** Minimum price filter (inclusive) */
  minPrice?: number;
  /** Maximum price filter (inclusive) */
  maxPrice?: number;
  /** Minimum capacity filter (inclusive) */
  minCapacity?: number;
  /** Page number for pagination (1-based, defaults to 1) */
  page?: number;
  /** Page size for pagination (defaults to 10, max 100) */
  size?: number;
  /** Sort field (price, type, number) */
  sortBy?: "price" | "type" | "number";
  /** Sort direction (asc, desc) */
  sortDirection?: "asc" | "desc";
}
