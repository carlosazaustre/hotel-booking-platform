import type { Room } from "../entities/room";
import type { RoomId } from "../value-objects/room-id";
import type { RoomNumber } from "../value-objects/room-number";
import type { RoomStatus } from "../value-objects/room-status";
import type { RoomType } from "../value-objects/room-type";

/**
 * Filtering criteria for room queries
 */
export interface RoomFilters {
  /** Filter by room type (optional) */
  type?: RoomType;
  /** Filter by room status (optional) */
  status?: RoomStatus;
  /** Filter by minimum price (optional) */
  minPrice?: number;
  /** Filter by maximum price (optional) */
  maxPrice?: number;
  /** Filter by minimum capacity (optional) */
  minCapacity?: number;
}

/**
 * Sorting options for room queries
 */
export interface RoomSorting {
  /** Field to sort by */
  field: "price" | "type" | "number";
  /** Sort direction */
  direction: "asc" | "desc";
}

/**
 * Pagination parameters for room queries
 */
export interface RoomPagination {
  /** Page number (1-based) */
  page: number;
  /** Number of items per page */
  limit: number;
}

/**
 * Result of a paginated room query
 */
export interface PaginatedRoomsResult {
  /** Array of rooms for the current page */
  rooms: Room[];
  /** Total number of rooms matching the filters */
  total: number;
  /** Current page number */
  page: number;
  /** Number of items per page */
  limit: number;
  /** Total number of pages */
  totalPages: number;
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
   * Find rooms with filtering, sorting, and pagination support.
   * @param filters Optional filtering criteria
   * @param sorting Optional sorting parameters
   * @param pagination Optional pagination parameters
   * @returns Paginated results with rooms and metadata
   */
  findWithFilters(
    filters?: RoomFilters,
    sorting?: RoomSorting,
    pagination?: RoomPagination,
  ): Promise<PaginatedRoomsResult>;

  /**
   * Delete (soft/hard) a room by its ID.
   * @param id The unique identifier of the room to delete.
   * @returns True if the room was deleted, otherwise false.
   */
  deleteById(id: RoomId): Promise<boolean>;
}
