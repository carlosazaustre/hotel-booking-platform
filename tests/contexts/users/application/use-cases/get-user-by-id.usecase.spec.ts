import type { ValidationError } from "@/shared/validation/validation-error";
import { givenInvalidUuid, givenValidUuid } from "@/test/fixtures/common";
import { givenValidUserId, givenValidUserProps } from "@/test/fixtures/domain/users";
import { givenMockedUserRepository } from "@/test/mocks/user-repository.mock";
import { vi } from "vitest";
import { User } from "@/users/domain/entities/user";
import type { UserRepository } from "@/users/domain/repositories/user-repository";
import { GetUserByIdUseCase } from "@/users/application/use-cases/get-user-by-id.usecase";

describe("GetUserByIdUseCase", () => {
  let userRepository: UserRepository;
  let useCase: GetUserByIdUseCase;

  beforeEach(() => {
    userRepository = givenMockedUserRepository();
    useCase = new GetUserByIdUseCase(userRepository);
  });

  it("should return a user by ID", async () => {
    // Given
    const uuid = givenValidUuid();
    const userId = givenValidUserId(uuid);
    const userProps = givenValidUserProps({ id: uuid });
    const user = User.create(userProps).getOrThrow();
    vi.mocked(userRepository.findById).mockResolvedValueOnce(user);

    // When
    const result = await useCase.execute(uuid);

    // Then
    expect(userRepository.findById).toHaveBeenCalledWith(userId);
    expect(result).toEqual(user);
  });

  it("should return NotFoundError when user does not exist", async () => {
    // Given
    const uuid = givenValidUuid();
    const userId = givenValidUserId(uuid);
    vi.mocked(userRepository.findById).mockResolvedValueOnce(undefined);

    // When
    const error = await useCase.execute(uuid);

    // Then
    expect(userRepository.findById).toHaveBeenCalledWith(userId);
    expect((error as ValidationError).name).toBe("ApplicationUserNotFoundError");
    expect((error as ValidationError).message).toBe(`User with ID ${uuid} not found.`);
  });

  it("should return an error when user ID is invalid", async () => {
    // Given
    const invalidUuid = givenInvalidUuid();

    // When
    const error = await useCase.execute(invalidUuid);

    // Then
    expect(userRepository.findById).not.toHaveBeenCalled();
    expect((error as ValidationError).name).toBe("InvalidIdError");
    expect((error as ValidationError).message).toBe("Invalid user id format");
  });
});
