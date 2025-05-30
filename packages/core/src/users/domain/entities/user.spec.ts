import { InvalidUserNameError } from "../errors/invalid-user-name.error";
import { InvalidUserRoleError } from "../errors/invalid-user-role.error";
import { UserRegisteredDomainEvent } from "../events/user-registered.event";
import { Email } from "../value-objects/email";
import { Password } from "../value-objects/password";
import { UserId } from "../value-objects/user-id";
import { User, type UserRole } from "./user";

// Test data builders
function givenValidUserId(): UserId {
  return UserId.generate("123e4567-e89b-12d3-a456-426614174000").getOrThrow();
}

function givenValidEmail(): Email {
  return Email.create("user@example.com").getOrThrow();
}

function givenValidPassword(): Password {
  return Password.create("Password123").getOrThrow();
}

function givenValidUserProps(
  overrides: Partial<{
    id: UserId;
    name: string;
    email: Email;
    password: Password;
    role: UserRole;
  }> = {},
) {
  return {
    id: givenValidUserId(),
    name: "Test User",
    email: givenValidEmail(),
    password: givenValidPassword(),
    role: "guest" as UserRole,
    ...overrides,
  };
}

function givenEmptyNameUserProps() {
  return givenValidUserProps({ name: "" });
}

function givenInvalidRoleUserProps() {
  return givenValidUserProps({ role: "invalid_role" as UserRole });
}

describe("User Entity", () => {
  it("should create a valid user", () => {
    // Given
    const props = givenValidUserProps();
    // When
    const result = User.create(props);
    // Then
    expect(result.isRight()).toBe(true);
    const user = result.getOrThrow();
    expect(user.id.equals(props.id)).toBe(true);
    expect(user.email.equals(props.email)).toBe(true);
    expect(user.name).toBe(props.name);
    expect(user.role).toBe(props.role);
  });

  it("should return InvalidUserNameError when name is empty", () => {
    // Given
    const props = givenEmptyNameUserProps();
    // When
    const result = User.create(props);
    // Then
    expect(result.isLeft()).toBe(true);
    const errors = result.getLeft();
    expect(Array.isArray(errors)).toBe(true);
    expect(errors).toHaveLength(1);
    expect(errors[0].name).toBe("InvalidUserNameError");
    expect(errors[0].field).toBe("userName");
    expect(errors[0].message).toBe("User name cannot be empty");
    expect(errors[0].code).toBe("required");
  });

  it("should return InvalidUserRoleError when role is invalid", () => {
    // Given
    const props = givenInvalidRoleUserProps();
    // When
    const result = User.create(props);
    // Then
    expect(result.isLeft()).toBe(true);
    const errors = result.getLeft();
    expect(errors[0].name).toBe("InvalidUserRoleError");
    expect(errors[0].field).toBe("role");
    expect(errors[0].message).toBe("Invalid user role");
  });

  it("should return multiple errors when multiple validations fail", () => {
    // Given
    const props = givenValidUserProps({
      name: "",
      role: "invalid_role" as UserRole,
    });
    // When
    const result = User.create(props);
    // Then
    expect(result.isLeft()).toBe(true);
    const errors = result.getLeft();
    expect(errors[0].name).toBe("InvalidUserNameError");
    expect(errors[1].name).toBe("InvalidUserRoleError");
  });

  it("should compare equality of users by Id", () => {
    // Given
    const props = givenValidUserProps();
    const result1 = User.create(props);
    const result2 = User.create({ ...props, name: "Other Name" });
    // When & Then
    expect(result1.isRight()).toBe(true);
    expect(result2.isRight()).toBe(true);

    const user1 = result1.getOrThrow();
    const user2 = result2.getOrThrow();

    expect(user1.equals(user2)).toBe(true);
  });

  it("should not be equal when users have different ids", () => {
    // Given
    const user1Result = User.create(givenValidUserProps());
    const user2Result = User.create(
      givenValidUserProps({
        id: UserId.generate().getOrThrow(),
      }),
    );
    // When & Then
    expect(user1Result.isRight()).toBe(true);
    expect(user2Result.isRight()).toBe(true);

    const user1 = user1Result.getOrThrow();
    const user2 = user2Result.getOrThrow();

    expect(user1.equals(user2)).toBe(false);
  });

  it("should emit a UserRegisteredDomainEvent on creation", () => {
    // Given
    const props = givenValidUserProps();
    const result = User.create(props);
    // When
    expect(result.isRight()).toBe(true);
    const user = result.getOrThrow();
    const events = user.pullDomainEvents();
    // Then
    expect(events).toHaveLength(1);
    expect(events[0]).toBeInstanceOf(UserRegisteredDomainEvent);

    const event = events[0] as UserRegisteredDomainEvent;
    expect(event.userId.equals(props.id)).toBe(true);
    expect(event.email.equals(props.email)).toBe(true);
    expect(event.userRole).toBe(props.role);
    expect(event.occurredOn).toBeInstanceOf(Date);
  });

  it("should clear domain events after pulling them", () => {
    // Given
    const props = givenValidUserProps();
    const result = User.create(props);
    // When
    expect(result.isRight()).toBe(true);
    const user = result.getOrThrow();

    const firstPull = user.pullDomainEvents();
    const secondPull = user.pullDomainEvents();
    // Then
    expect(firstPull).toHaveLength(1);
    expect(secondPull).toHaveLength(0);
  });

  it("should return string representation of user", () => {
    // Given
    const props = givenValidUserProps();
    const result = User.create(props);
    // When
    expect(result.isRight()).toBe(true);
    const user = result.getOrThrow();
    const stringRepresentation = user.toString();
    // Then
    expect(stringRepresentation).toBe(
      `User(${user.id.toString()}, ${user.name}, ${user.email.toString()}, ${user.role})`,
    );
  });
});
