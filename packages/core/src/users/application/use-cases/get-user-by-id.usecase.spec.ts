import { vi } from "vitest";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import type { User } from "../../domain/entities/user";
import type { UserRepository } from "../../domain/repositories/user-repository";
import { UserId } from "../../domain/value-objects/user-id";
import { GetUserByIdUseCase } from "./get-user-by-id.usecase";

describe("GetUserByIdUseCase", () => {
  let userRepository: UserRepository;
  let useCase: GetUserByIdUseCase;

  beforeEach(() => {
    userRepository = {
      findById: vi.fn(),
      findByEmail: vi.fn(),
      save: vi.fn(),
      findAll: vi.fn(),
      deleteById: vi.fn(),
    } as unknown as UserRepository;
    useCase = new GetUserByIdUseCase(userRepository);
  });

  it("should return a user by ID", async () => {
    // Given
    const uuid = "123e4567-e89b-12d3-a456-426614174000";
    const userId = UserId.generate(uuid).getOrThrow();
    const user = { id: userId } as unknown as User;
    vi.mocked(userRepository.findById).mockResolvedValueOnce(user);
    // When
    const result = await useCase.execute(uuid);
    // Then
    expect(userRepository.findById).toHaveBeenCalledWith(userId);
    expect(result).toEqual(user);
  });

  it("should return NotFoundError when user does not exist", async () => {
    // Given
    const uuid = "123e4567-e89b-12d3-a456-426614174000";
    const userId = UserId.generate(uuid).getOrThrow();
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
    const invalid = "invalid-uuid";
    // When
    const error = await useCase.execute(invalid);
    // Then
    expect(userRepository.findById).not.toHaveBeenCalled();
    expect((error as ValidationError).name).toBe("InvalidIdError");
    expect((error as ValidationError).message).toBe("Invalid user id format");
  });
});
