import type { ValidationError } from "../../../_shared/validation/validation-error";
import type { User } from "../../domain/entities/user";
import type { UserRepository } from "../../domain/repositories/user-repository";
import { UserId } from "../../domain/value-objects/user-id";
import { ApplicationUserNotFoundError } from "../errors/application-user-not-found.error";

/**
 * Use case for retrieving a user by their ID.
 * 
 * This use case validates the provided user ID and fetches the corresponding
 * user from the repository. Returns either the user entity or a validation error.
 * 
 * @example
 * ```typescript
 * const useCase = new GetUserByIdUseCase(userRepository);
 * const result = await useCase.execute("user-id-123");
 * 
 * if (result instanceof User) {
 *   console.log('User found:', result.name);
 * } else {
 *   console.error('Error:', result.message);
 * }
 * ```
 */
export class GetUserByIdUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  /**
   * Executes the use case to get a user by ID.
   * 
   * @param userId - The user ID as a string
   * @returns Promise resolving to either a User entity or a ValidationError
   * 
   * @example
   * ```typescript
   * const result = await useCase.execute("550e8400-e29b-41d4-a716-446655440000");
   * ```
   */
  async execute(userId: string): Promise<User | ValidationError> {
    // 1.  Validate User ID
    const userIdOrError = UserId.generate(userId);
    if (userIdOrError.isLeft()) {
      return userIdOrError.getLeft();
    }
    const userIdValue = userIdOrError.getRight();

    // 2.  Fetch User from Repository
    const user = await this.userRepository.findById(userIdValue);
    if (!user) {
      return new ApplicationUserNotFoundError(userIdValue.value);
    }

    // 3.  Return User
    return user;
  }
}
