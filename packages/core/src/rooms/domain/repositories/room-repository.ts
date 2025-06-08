import type { Criteria } from "@/shared/criteria/Criteria";
import type { Room } from "../entities/room";
import type { RoomId } from "../value-objects/room-id";
import type { RoomNumber } from "../value-objects/room-number";
import type { RoomStatus } from "../value-objects/room-status";
import type { RoomType } from "../value-objects/room-type";

/**
 * Criteria for filtering and searching rooms.
 */
export interface RoomFilterCriteria {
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
 * Pagination parameters for room queries.
 */
export interface RoomPaginationOptions {
  /** Page number (1-based) */
  page: number;
  /** Number of items per page */
  size: number;
}

/**
 * Sorting options for room queries.
 */
export interface RoomSortOptions {
  /** Field to sort by */
  field: "price" | "type" | "number";
  /** Sort direction */
  direction: "asc" | "desc";
}

/**
 * Result of a paginated room search.
 */
export interface RoomSearchResult {
  /** Array of rooms matching the criteria */
  rooms: Room[];
  /** Total number of rooms matching the criteria (without pagination) */
  totalCount: number;
}

export interface RoomRepository {
  /**
   * Persist a room entity (save or update).
   * if the room exists, it will be updated.
   * @param room
   */
  save(room: Room): Promise<void>;

  /**
   * Find a room by its ID.
   * @param id The unique identifier of the room.
   * @returns The room if found, otherwise undefined.
   */
  findById(id: RoomId): Promise<Room | undefined>;

  /**
   * Find a room by its number.
   * @param number The room number.
   * @returns The room if found, otherwise undefined.
   */
  findByNumber(number: RoomNumber): Promise<Room | undefined>;

  /**
   * Find rooms by their type.
   * @param type The type of the room (e.g., single, double, suite).
   * @returns An array of rooms matching the specified type.
   */
  findByType(type: RoomType): Promise<Room[]>;

  /**
   * Find all rooms (optionally filtered by type).
   * @param type Optional parameter to filter rooms by type.
   * @returns An array of all rooms.
   */
  findAll(type?: RoomType): Promise<Room[]>;

  /**
   * Delete (soft/hard) a room by its ID.
   * @param id The unique identifier of the room to delete.
   * @returns True if the room was deleted, otherwise false.
   */
  deleteById(id: RoomId): Promise<boolean>;

  /**
   * Find rooms with filtering, pagination, and sorting.
   * @param criteria Optional filtering criteria
   * @param pagination Pagination options
   * @param sort Optional sorting options
   * @returns Paginated search result with rooms and total count
   */
  findWithFilters(
    criteria?: RoomFilterCriteria,
    pagination?: RoomPaginationOptions,
    sort?: RoomSortOptions,
  ): Promise<RoomSearchResult>;

  /**
   * Find rooms matching the specified criteria.
   * @param criteria Criteria object containing filters, order, and pagination
   * @returns Array of rooms matching the criteria
   */
  matching(criteria: Criteria): Promise<Room[]>;
}
