import { vi } from "vitest";
import { givenInvalidUuid, givenValidUuid } from "../../../../__tests__/fixtures/common";
import { givenValidUserId, givenValidUserProps } from "../../../../__tests__/fixtures/domain/users";
import { givenMockedUserRepository } from "../../../../__tests__/mocks/user-repository.mock";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import { User } from "../../domain/entities/user";
import type { UserRepository } from "../../domain/repositories/user-repository";
import { GetUserByIdUseCase } from "./get-user-by-id.usecase";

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
    const userProps = givenValidUserProps({ id: userId });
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
