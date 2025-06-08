import { givenEmptyNameUserProps, givenInvalidRoleUserProps, givenValidUserProps } from "@/test/fixtures";
import { UserRegisteredDomainEvent } from "../events/user-registered.event";
import { UserId } from "../value-objects/user-id";
import { User, type UserRole } from "./user";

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

  describe("createFromPrimitives", () => {
    it("should create a user from primitive data", () => {
      // Given
      const primitiveProps = {
        name: "John Doe",
        email: "john@example.com",
        role: "guest" as const,
      };
      
      // When
      const userResult = User.createFromPrimitives(primitiveProps);
      
      // Then
      expect(userResult.isRight()).toBe(true);
      const user = userResult.getRight();
      expect(user.name).toBe("John Doe");
      expect(user.email.value).toBe("john@example.com");
      expect(user.role).toBe("guest");
      expect(user.providerId).toBeUndefined();
    });

    it("should create a user with provider ID from primitive data", () => {
      // Given
      const primitiveProps = {
        name: "Jane Doe",
        email: "jane@example.com",
        role: "admin" as const,
        providerId: "provider-123",
      };
      
      // When
      const userResult = User.createFromPrimitives(primitiveProps);
      
      // Then
      expect(userResult.isRight()).toBe(true);
      const user = userResult.getRight();
      expect(user.name).toBe("Jane Doe");
      expect(user.email.value).toBe("jane@example.com");
      expect(user.role).toBe("admin");
      expect(user.providerId?.value).toBe("provider-123");
    });

    it("should return validation errors for invalid primitive data", () => {
      // Given
      const primitiveProps = {
        name: "", // Invalid empty name
        email: "invalid-email", // Invalid email format
        role: "invalid" as any, // Invalid role
      };
      
      // When
      const userResult = User.createFromPrimitives(primitiveProps);
      
      // Then
      expect(userResult.isLeft()).toBe(true);
      const errors = userResult.getLeft();
      expect(errors.length).toBeGreaterThan(0);
    });

    it("should emit UserRegisteredDomainEvent when created from primitives", () => {
      // Given
      const primitiveProps = {
        name: "Test User",
        email: "test@example.com",
        role: "guest" as const,
      };
      
      // When
      const userResult = User.createFromPrimitives(primitiveProps);
      
      // Then
      expect(userResult.isRight()).toBe(true);
      const user = userResult.getRight();
      const events = user.pullDomainEvents();
      expect(events).toHaveLength(1);
      expect(events[0]).toBeInstanceOf(UserRegisteredDomainEvent);
    });
  });
});
