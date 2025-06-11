import type { ValidationError } from "@/shared/validation/validation-error";
import { givenInvalidEmailString, givenValidEmailString } from "@/test/fixtures/common";
import { givenValidEmail, givenValidUserProps } from "@/test/fixtures/domain/users";
import { givenMockedUserRepository } from "@/test/mocks/user-repository.mock";
import { vi } from "vitest";
import { User } from "@/users/domain/entities/user";
import type { UserRepository } from "@/users/domain/repositories/user-repository";
import { GetUserByEmailUseCase } from "@/users/application/use-cases/get-user-by-email.usecase";

describe("GetUserByEmailUseCase", () => {
  let userRepository: UserRepository;
  let useCase: GetUserByEmailUseCase;

  beforeEach(() => {
    userRepository = givenMockedUserRepository();
    useCase = new GetUserByEmailUseCase(userRepository);
  });

  it("should return a user by email", async () => {
    // Given
    const email = givenValidEmailString();
    const emailVO = givenValidEmail(email);
    const userProps = givenValidUserProps({ email });
    const user = User.create(userProps).getOrThrow();
    vi.mocked(userRepository.findByEmail).mockResolvedValueOnce(user);

    // When
    const result = await useCase.execute(email);

    // Then
    expect(userRepository.findByEmail).toHaveBeenCalledWith(emailVO);
    expect(result).toEqual(user);
  });

  it("should return NotFoundError when user does not exist", async () => {
    // Given
    const email = givenValidEmailString();
    const emailVO = givenValidEmail(email);
    vi.mocked(userRepository.findByEmail).mockResolvedValueOnce(undefined);

    // When
    const error = await useCase.execute(email);

    // Then
    expect(userRepository.findByEmail).toHaveBeenCalledWith(emailVO);
    expect((error as ValidationError).name).toBe("ApplicationUserNotFoundByEmailError");
    expect((error as ValidationError).message).toBe(`User with email ${email} not found.`);
  });

  it("should return an error when email is invalid", async () => {
    // Given
    const invalidEmail = givenInvalidEmailString();

    // When
    const error = await useCase.execute(invalidEmail);

    // Then
    expect(userRepository.findByEmail).not.toHaveBeenCalled();
    expect((error as ValidationError).name).toBe("InvalidEmailError");
    expect((error as ValidationError).message).toBe("Invalid email format");
  });
});
