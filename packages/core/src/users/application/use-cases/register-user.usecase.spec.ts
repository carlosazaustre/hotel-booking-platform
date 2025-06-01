import { vi } from "vitest";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import { User } from "../../domain/entities/user";
import type { UserRepository } from "../../domain/repositories/user-repository";
import { Email } from "../../domain/value-objects/email";
import { Password } from "../../domain/value-objects/password";
import { RegisterUserUseCase } from "./register-user.usecase";

function givenValidRegisterUserDTO() {
  return {
    email: "test@example.com",
    password: "Password123",
    name: "John Doe",
    role: "guest" as "guest" | "admin",
  };
}
function givenExistingUser(email: string) {
  return User.create({
    name: "Jane Doe",
    email: Email.create(email).getOrThrow(),
    password: Password.create("Password123").getOrThrow(),
    role: "admin",
  }) as unknown as User;
}

describe("RegisterUserUseCase", () => {
  let userRepository: UserRepository;
  let useCase: RegisterUserUseCase;

  beforeEach(() => {
    userRepository = {
      save: vi.fn(),
      findById: vi.fn(),
      findByEmail: vi.fn(),
      findAll: vi.fn(),
      deleteById: vi.fn(),
    } as unknown as UserRepository;
    useCase = new RegisterUserUseCase(userRepository);
  });

  it("should register a new user when email is unique", async () => {
    // Given
    const dto = givenValidRegisterUserDTO();
    vi.mocked(userRepository.findByEmail).mockResolvedValueOnce(undefined);
    // When
    const result = await useCase.execute(dto);
    // Then
    expect(userRepository.save).toHaveBeenCalledWith(expect.any(User));
    expect(result).toBe(true);
  });

  it("should return an error when email already exists", async () => {
    // Given
    const dto = givenValidRegisterUserDTO();
    const existingUser = givenExistingUser(dto.email);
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
      email: "invalid-email",
      password: "short",
      name: "",
      role: "guest" as "guest" | "admin",
    };
    // When
    const error = await useCase.execute(dto);
    // Then
    expect(userRepository.save).not.toHaveBeenCalled();
    expect((error as ValidationError).name).toBe("ApplicationInvalidUserDataError");
    expect((error as ValidationError).message).toContain("Invalid user data provided.");
  });
});
