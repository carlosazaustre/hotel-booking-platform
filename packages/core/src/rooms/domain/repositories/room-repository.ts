import type { Criteria } from "../../../_shared/domain/criteria";
import type { PaginatedRoomsResult } from "../criteria/room-criteria";
import type { Room } from "../entities/room";
import type { RoomId } from "../value-objects/room-id";
import type { RoomNumber } from "../value-objects/room-number";
import type { RoomType } from "../value-objects/room-type";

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
   * Find rooms matching the specified criteria.
   * @param criteria Search criteria with filters, sorting, and pagination
   * @returns Paginated results with rooms and metadata
   */
  matching(criteria: Criteria): Promise<PaginatedRoomsResult>;

  /**
   * Delete (soft/hard) a room by its ID.
   * @param id The unique identifier of the room to delete.
   * @returns True if the room was deleted, otherwise false.
   */
  deleteById(id: RoomId): Promise<boolean>;
}
