/**
 * Data Transfer Object for listing rooms with filters and pagination.
 *
 * Contains all optional parameters for filtering, sorting, and paginating room results.
 * Used by the ListRoomsUseCase to process room search requests.
 *
 * @example
 * ```typescript
 * const listRoomsDTO: ListRoomsDTO = {
 *   type: "double",
 *   status: "available",
 *   minPrice: 50,
 *   maxPrice: 200,
 *   minCapacity: 2,
 *   sortBy: "price",
 *   sortDirection: "asc",
 *   page: 1,
 *   limit: 10
 * };
 *
 * const result = await listRoomsUseCase.execute(listRoomsDTO);
 * ```
 */
export interface ListRoomsDTO {
  /** Filter by room type (optional) */
  type?: string;
  /** Filter by room status (optional) */
  status?: string;
  /** Filter by minimum price (optional) */
  minPrice?: number;
  /** Filter by maximum price (optional) */
  maxPrice?: number;
  /** Filter by minimum capacity (optional) */
  minCapacity?: number;
  /** Field to sort by (optional, defaults to "number") */
  sortBy?: "price" | "type" | "number";
  /** Sort direction (optional, defaults to "asc") */
  sortDirection?: "asc" | "desc";
  /** Page number (optional, defaults to 1) */
  page?: number;
  /** Number of items per page (optional, defaults to 10) */
  limit?: number;
}
