import { Criteria } from "../../../_shared/domain/criteria";
import type { PaginatedResult } from "../../../_shared/domain/criteria";
import type { Room } from "../entities/room";
import type { RoomStatus } from "../value-objects/room-status";
import type { RoomType } from "../value-objects/room-type";

/**
 * Room-specific criteria builder with type-safe methods
 */
export class RoomCriteria {
  private constructor(private readonly criteria: Criteria) {}

  /**
   * Create empty room criteria
   */
  static empty(): RoomCriteria {
    return new RoomCriteria(Criteria.empty());
  }

  /**
   * Filter by room type
   */
  withType(type: RoomType): RoomCriteria {
    const newCriteria = this.criteria.addFilter("type", "equals", type.value);
    return new RoomCriteria(newCriteria);
  }

  /**
   * Filter by room status
   */
  withStatus(status: RoomStatus): RoomCriteria {
    const newCriteria = this.criteria.addFilter("status", "equals", status.value);
    return new RoomCriteria(newCriteria);
  }

  /**
   * Filter by minimum price
   */
  withMinPrice(minPrice: number): RoomCriteria {
    const newCriteria = this.criteria.addFilter("price", "greater_than_or_equal", minPrice);
    return new RoomCriteria(newCriteria);
  }

  /**
   * Filter by maximum price
   */
  withMaxPrice(maxPrice: number): RoomCriteria {
    const newCriteria = this.criteria.addFilter("price", "less_than_or_equal", maxPrice);
    return new RoomCriteria(newCriteria);
  }

  /**
   * Filter by minimum capacity
   */
  withMinCapacity(minCapacity: number): RoomCriteria {
    const newCriteria = this.criteria.addFilter("capacity", "greater_than_or_equal", minCapacity);
    return new RoomCriteria(newCriteria);
  }

  /**
   * Sort by price
   */
  sortByPrice(direction: "asc" | "desc" = "asc"): RoomCriteria {
    const newCriteria = this.criteria.addOrder("price", direction);
    return new RoomCriteria(newCriteria);
  }

  /**
   * Sort by room type
   */
  sortByType(direction: "asc" | "desc" = "asc"): RoomCriteria {
    const newCriteria = this.criteria.addOrder("type", direction);
    return new RoomCriteria(newCriteria);
  }

  /**
   * Sort by room number
   */
  sortByNumber(direction: "asc" | "desc" = "asc"): RoomCriteria {
    const newCriteria = this.criteria.addOrder("number", direction);
    return new RoomCriteria(newCriteria);
  }

  /**
   * Add pagination
   */
  paginate(page: number, limit: number): RoomCriteria {
    const newCriteria = this.criteria.addPagination(page, limit);
    return new RoomCriteria(newCriteria);
  }

  /**
   * Get the underlying criteria
   */
  getCriteria(): Criteria {
    return this.criteria;
  }
}

/**
 * Result of a paginated room query
 */
export type PaginatedRoomsResult = PaginatedResult<Room>;
