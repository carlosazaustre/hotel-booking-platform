import type { ValidationError } from "../../../_shared/validation/validation-error";
import type { User } from "../../domain/entities/user";
import type { UserRepository } from "../../domain/repositories/user-repository";
import { UserId } from "../../domain/value-objects/user-id";
import { ApplicationUserNotFoundError } from "../errors/application-user-not-found.error";

export class GetUserByIdUseCase {
  constructor(private readonly userRepository: UserRepository) {}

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
