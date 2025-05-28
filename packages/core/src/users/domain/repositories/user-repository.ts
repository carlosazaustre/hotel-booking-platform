import type { User } from "../entities/user";
import type { UserId } from "../../../shared/value-objects/id";
import type { Email } from "../value-objects/email";

export interface UserRepository {
  /**
   * Persists an user (create or update).
   * If the user already exists, it will be updated.
   */
  save(user: User): Promise<void>;

  /**
   * Finds an user by its ID.
   * @returns undefined if the user does not exist.
   */
  findById(id: UserId): Promise<User | undefined>;

  /**
   * Finds an user by its email.
   * @returns undefined if the user does not exist.
   */
  findByEmail(email: Email): Promise<User | undefined>;

  /**
   * Removes (soft/hard) an user by its ID.
   * @returns true if the user existed and was removed, false otherwise.
   */
  removeById(userId: UserId): Promise<boolean>;

  /**
   * Retrieves all users.
   * Optional for admin/backoffice, tests, etc.
   * @returns A promise that resolves to an array of User entities.
   */
  findAll(): Promise<User[]>;
}
