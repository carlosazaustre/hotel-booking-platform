import type { ValidationError } from "../../../_shared/validation/validation-error";
import { User } from "../../domain/entities/user";
import type { UserRepository } from "../../domain/repositories/user-repository";
import { Email } from "../../domain/value-objects/email";
import { Password } from "../../domain/value-objects/password";
import type { RegisterUserDTO } from "../dtos/register-user.dto";
import { ApplicationEmailExistsError } from "../errors/application-email-exists.error";
import { ApplicationInvalidUserDataError } from "../errors/application-invalid-user-data.error";

export class RegisterUserUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  async execute(dto: RegisterUserDTO): Promise<boolean | ValidationError> {
    const errors: ValidationError[] = [];

    // 1. Validate Data
    const emailOrError = Email.create(dto.email);
    if (emailOrError.isLeft()) {
      const error = emailOrError.getLeft();
      errors.push(error);
    }

    const passwordOrError = Password.create(dto.password);
    if (passwordOrError.isLeft()) {
      const error = passwordOrError.getLeft();
      errors.push(error);
    }

    if (errors.length > 0) {
      return new ApplicationInvalidUserDataError(errors);
    }

    // 2. Validating Application Logic
    const email = emailOrError.getRight();
    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      return new ApplicationEmailExistsError(dto.email);
    }

    const password = passwordOrError.getRight();

    // 2. Create User
    const userOrError = User.create({
      name: dto.name,
      email,
      password,
      role: dto.role,
    });
    if (userOrError.isLeft()) {
      const errors = userOrError.getLeft();
      return new ApplicationInvalidUserDataError(errors);
    }

    const validUser = userOrError.getRight();

    // 3. Save User
    await this.userRepository.save(validUser);
    return true;
  }
}
