import type { InvalidUserNameError } from "../errors/invalid-user-name.error";
import type { InvalidUserRoleError } from "../errors/invalid-user-role.error";
import { UserRegisteredDomainEvent } from "../events/user-registered.event";
import { Email } from "../value-objects/email";
import { Password } from "../value-objects/password";
import { UserId } from "../value-objects/user-id";
import { User, type UserRole } from "./user";

// Test data builders
function givenValidUserId(): UserId {
  const result = UserId.generate("123e4567-e89b-12d3-a456-426614174000");
  if (Array.isArray(result)) {
    throw new Error(`Failed to create UserId: ${result[0].message}`);
  }
  return result;
}

function givenValidEmail(): Email {
  const result = Email.create("user@example.com");
  if (Array.isArray(result)) {
    throw new Error(`Failed to create Email: ${result[0].message}`);
  }
  return result;
}

function givenValidPassword(): Password {
  const result = Password.create("Password123");
  if (Array.isArray(result)) {
    throw new Error(`Failed to create Password: ${result[0].message}`);
  }
  return result;
}
// biome-ignore lint/suspicious/noExplicitAny: <Could be any type>
function givenValidUserProps(overrides: Partial<any> = {}) {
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
  return givenValidUserProps({ role: "invalid_role" });
}

describe("User Entity", () => {
  it("should create a valid user", () => {
    // Given
    const props = givenValidUserProps();
    // When
    const result = User.create(props);
    // Then
    expect(Array.isArray(result)).toBe(false);
    const user = result as User;
    expect(user.id.equals(props.id)).toBe(true);
    expect(user.email.equals(props.email)).toBe(true);
    expect(user.name).toBe(props.name);
    expect(user.role).toBe(props.role);
  });

  it("Should return InvalidUserNameError when name is empty", () => {
    // Given
    const props = givenEmptyNameUserProps();
    // When
    const result = User.create(props);
    // Then
    expect(Array.isArray(result)).toBe(true);
    const error = result as InvalidUserNameError[];
    expect(error[0]).toBeInstanceOf(Error);
    expect(error[0].name).toBe("InvalidUserNameError");
    expect(error[0].field).toBe("userName");
    expect(error[0].message).toBe("User name cannot be empty");
    expect(error[0].code).toBe("required");
  });

  it("Should return InvalidUserRoleError when role is invalid", () => {
    // Given
    const props = givenInvalidRoleUserProps();
    // When
    const result = User.create(props);
    // Then
    expect(Array.isArray(result)).toBe(true);
    const error = result as InvalidUserRoleError[];
    expect(error[0]).toBeInstanceOf(Error);
    expect(error[0].name).toBe("InvalidUserRoleError");
    expect(error[0].field).toBe("role");
    expect(error[0].message).toBe("Invalid user role");
  });

  it("should compare equality of users by Id", () => {
    // Given
    const props = givenValidUserProps();
    const resultUser1 = User.create(props);
    const resultUser2 = User.create({ ...props, name: "Other Name" });

    expect(Array.isArray(resultUser1)).toBe(false);
    expect(Array.isArray(resultUser2)).toBe(false);
    const user1 = resultUser1 as User;
    const user2 = resultUser2 as User;
    // When
    const isEqual = user1.id.equals(user2.id);
    // Then
    expect(isEqual).toBe(true);
  });

  it("should emit a UserRegisteredDomainEvent on creation", () => {
    // Given
    const props = givenValidUserProps();
    const result = User.create(props);
    expect(Array.isArray(result)).toBe(false);
    const user = result as User;
    // When
    const events = user.pullDomainEvents();
    // Then
    expect(events).toHaveLength(1);
    expect(events[0]).toBeInstanceOf(UserRegisteredDomainEvent);
    const event = events[0] as UserRegisteredDomainEvent;
    expect(event.userId.equals(props.id)).toBe(true);
    expect(event.email.equals(props.email)).toBe(true);
    expect(event.occurredOn).toBeInstanceOf(Date);
  });
});
