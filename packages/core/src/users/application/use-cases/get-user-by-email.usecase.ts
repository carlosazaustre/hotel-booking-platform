import type { ValidationError } from "../../../_shared/validation/validation-error";
import type { User } from "../../domain/entities/user";
import type { UserRepository } from "../../domain/repositories/user-repository";
import { Email } from "../../domain/value-objects/email";
import { ApplicationUserNotFoundByEmailError } from "../errors/application-user-not-found-by-email.error";

/**
 * Use case for retrieving a user by their email address.
 * 
 * This use case validates the provided email address and fetches the corresponding
 * user from the repository. Returns either the user entity or a validation error.
 * 
 * @example
 * ```typescript
 * const useCase = new GetUserByEmailUseCase(userRepository);
 * const result = await useCase.execute("user@example.com");
 * 
 * if (result instanceof User) {
 *   console.log('User found:', result.name);
 * } else {
 *   console.error('Error:', result.message);
 * }
 * ```
 */
export class GetUserByEmailUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  /**
   * Executes the use case to get a user by email.
   * 
   * @param email - The user email as a string
   * @returns Promise resolving to either a User entity or a ValidationError
   * 
   * @example
   * ```typescript
   * const result = await useCase.execute("john.doe@company.com");
   * ```
   */
  async execute(email: string): Promise<User | ValidationError> {
    // 1.  Validate Email
    const emailOrError = Email.create(email);
    if (emailOrError.isLeft()) {
      return emailOrError.getLeft();
    }
    const emailValue = emailOrError.getRight();

    // 2.  Fetch User from Repository
    const user = await this.userRepository.findByEmail(emailValue);
    if (!user) {
      return new ApplicationUserNotFoundByEmailError(email);
    }

    // 3.  Return User
    return user;
  }
}
