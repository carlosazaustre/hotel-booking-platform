import type { RoomStatus } from "@/rooms/domain/value-objects/room-status";
import type { RoomType } from "@/rooms/domain/value-objects/room-type";
import { Criteria } from "@/shared/criteria/Criteria";

/**
 * Room-specific filters interface that provides type safety for room searches.
 * This shows how the generic Criteria pattern can be extended for specific features.
 */
export interface RoomFilters {
  /** Filter by room type */
  type?: RoomType;
  /** Filter by room status */
  status?: RoomStatus;
  /** Minimum price filter (inclusive) */
  minPrice?: number;
  /** Maximum price filter (inclusive) */
  maxPrice?: number;
  /** Minimum capacity filter (inclusive) */
  minCapacity?: number;
}

/**
 * Room-specific criteria that extends the generic Criteria class.
 * This provides type-safe filters specifically for room searches.
 */
export class RoomCriteria extends Criteria {
  constructor(params: {
    filters?: RoomFilters;
    order?: { field: string; direction?: string };
    pagination?: { offset?: number; limit?: number };
  }) {
    super({
      filters: params.filters,
      order: params.order,
      pagination: params.pagination,
    });
  }

  /**
   * Get typed room filters
   */
  getRoomFilters(): RoomFilters {
    return this.filters as RoomFilters;
  }
}
