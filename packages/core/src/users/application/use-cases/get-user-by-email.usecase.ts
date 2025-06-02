import type { ValidationError } from "../../../_shared/validation/validation-error";
import type { User } from "../../domain/entities/user";
import type { UserRepository } from "../../domain/repositories/user-repository";
import { Email } from "../../domain/value-objects/email";
import { ApplicationUserNotFoundByEmailError } from "../errors/application-user-not-found-by-email.error";

export class GetUserByEmailUseCase {
  constructor(private readonly userRepository: UserRepository) {}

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
