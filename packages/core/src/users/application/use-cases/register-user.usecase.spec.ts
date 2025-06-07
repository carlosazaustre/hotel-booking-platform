import { vi } from "vitest";
import { givenInvalidEmailString } from "../../../../__tests__/fixtures/common";
import { givenValidEmail, givenValidUserProps } from "../../../../__tests__/fixtures/domain/users";
import { givenMockedUserRepository } from "../../../../__tests__/mocks/user-repository.mock";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import { MockAuthProvider } from "../../../auth/infrastructure/providers/mock-auth-provider";
import { User } from "../../domain/entities/user";
import type { UserRepository } from "../../domain/repositories/user-repository";
import { RegisterUserUseCase } from "./register-user.usecase";

describe("RegisterUserUseCase", () => {
  let userRepository: UserRepository;
  let authProvider: MockAuthProvider;
  let useCase: RegisterUserUseCase;

  beforeEach(() => {
    userRepository = givenMockedUserRepository();
    authProvider = new MockAuthProvider();
    useCase = new RegisterUserUseCase(userRepository, authProvider);
  });

  it("should register a new user when email is unique", async () => {
    // Given
    const validEmail = givenValidEmail();
    const dto = {
      email: validEmail.toString(),
      password: "Password123",
      name: "John Doe",
      role: "guest" as const,
    };

    vi.mocked(userRepository.findByEmail).mockResolvedValueOnce(undefined);

    // When
    const result = await useCase.execute(dto);

    // Then
    expect(userRepository.findByEmail).toHaveBeenCalledWith(expect.any(Object));
    expect(userRepository.save).toHaveBeenCalledWith(expect.any(User));
    expect(result).toBe(true);
  });

  it("should return an error when email already exists", async () => {
    // Given
    const existingUserProps = givenValidUserProps();
    const existingUser = User.create(existingUserProps).getOrThrow();
    const dto = {
      email: existingUserProps.email.value,
      password: "Password123",
      name: "John Doe",
      role: "guest" as const,
    };
    vi.mocked(userRepository.findByEmail).mockResolvedValueOnce(existingUser);

    // When
    const error = await useCase.execute(dto);

    // Then
    expect(userRepository.save).not.toHaveBeenCalled();
    expect((error as ValidationError).name).toBe("ApplicationEmailExistsError");
    expect((error as ValidationError).message).toBe(`User with email ${dto.email} already exists.`);
  });

  it("should return an error if user data is invalid", async () => {
    // Given
    const dto = {
      email: givenInvalidEmailString(),
      password: "Password123",
      name: "",
      role: "guest" as const,
    };

    // When
    const error = await useCase.execute(dto);

    // Then
    expect(userRepository.save).not.toHaveBeenCalled();
    expect((error as ValidationError).name).toBe("ApplicationInvalidUserDataError");
    expect((error as ValidationError).message).toContain("Invalid user data provided.");
  });
});
