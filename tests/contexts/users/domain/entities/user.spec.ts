import { givenEmptyNameUserProps, givenInvalidRoleUserProps, givenValidUserProps } from "@/test/fixtures";
import { givenAnotherValidUuid, givenValidUuid } from "@/test/fixtures/common";
import { UserRegisteredDomainEvent } from "@/users/domain/events/user-registered.event";
import { UserId } from "@/users/domain/value-objects/user-id";
import { User, type UserRole } from "@/users/domain/entities/user";

describe("User Entity", () => {
  it("should create a valid user", () => {
    // Given
    const props = givenValidUserProps();
    // When
    const result = User.create(props);
    // Then
    expect(result.isRight()).toBe(true);
    const user = result.getOrThrow();
    expect(user.id.value).toBe(props.id);
    expect(user.email.value).toBe(props.email);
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
        id: givenAnotherValidUuid(),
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
    expect(event.userId.value).toBe(props.id);
    expect(event.email.value).toBe(props.email);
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
