import type { AuthProvider } from "@/auth/domain/services/auth-provider";
import type { ValidationError } from "@/shared/validation/validation-error";
import { User } from "../../domain/entities/user";
import type { UserRepository } from "../../domain/repositories/user-repository";
import { Email } from "../../domain/value-objects/email";
import { Password } from "../../domain/value-objects/password";
import type { RegisterUserDTO } from "../dtos/register-user.dto";
import { ApplicationEmailExistsError } from "../errors/application-email-exists.error";
import { ApplicationInvalidUserDataError } from "../errors/application-invalid-user-data.error";

/**
 * Use case for registering users with external authentication.
 *
 * This use case now delegates authentication to the auth module
 * and only handles user profile data in the users domain.
 */
export class RegisterUserUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly authProvider: AuthProvider,
  ) {}

  async execute(dto: RegisterUserDTO): Promise<boolean | ValidationError> {
    const errors: ValidationError[] = [];

    // 1. Validate email and password formats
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

    const email = emailOrError.getRight();
    const password = passwordOrError.getRight();

    // 2. Check if user already exists in our system
    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      return new ApplicationEmailExistsError(dto.email);
    }

    // 3. Register user with external auth provider using value objects
    const providerId = await this.authProvider.register(email, password);
    if (!providerId) {
      return new ApplicationInvalidUserDataError([
        {
          name: "AuthProviderRegistrationError",
          message: "Failed to register user with authentication provider",
        } as ValidationError,
      ]);
    }

    // 4. Create user profile (with provider ID but without password)
    const userOrError = User.create({
      name: dto.name,
      email: dto.email, // Pass primitive email string
      role: dto.role,
      providerId,
    });
    if (userOrError.isLeft()) {
      const errors = userOrError.getLeft();
      return new ApplicationInvalidUserDataError(errors);
    }

    const validUser = userOrError.getRight();

    // 5. Save user profile
    await this.userRepository.save(validUser);
    return true;
  }
}
