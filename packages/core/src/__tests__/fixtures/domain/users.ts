import type { UserRole } from "../../../users/domain/entities/user";
import { User } from "../../../users/domain/entities/user";
import { Email } from "../../../users/domain/value-objects/email";
import { UserId } from "../../../users/domain/value-objects/user-id";
import { givenAnotherValidEmailString, givenAnotherValidUuid, givenValidEmailString, givenValidUuid } from "../common";

/**
 * User value objects test builders
 */

export function givenValidUserId(uuid?: string): UserId {
  return UserId.generate(uuid || givenValidUuid()).getOrThrow();
}

export function givenAnotherUserId(uuid?: string): UserId {
  return UserId.generate(uuid || givenAnotherValidUuid()).getOrThrow();
}

export function givenNewUserId(): UserId {
  return UserId.generate().getOrThrow();
}

export function givenValidEmail(email?: string): Email {
  return Email.create(email || givenValidEmailString()).getOrThrow();
}
export function givenInvalidEmail(email?: string): unknown {
  return Email.create(email || "invalid-email").getLeft();
}

export function givenAnotherEmail(email?: string): Email {
  return Email.create(email || givenAnotherValidEmailString()).getOrThrow();
}

/**
 * User entities test builders
 */

export interface UserPropsOverrides {
  id?: UserId;
  name?: string;
  email?: Email;
  role?: UserRole;
}

export function givenValidUserProps(overrides: UserPropsOverrides = {}) {
  return {
    id: overrides.id || givenValidUserId(),
    name: overrides.name !== undefined ? overrides.name : "Test User",
    email: overrides.email || givenValidEmail(),
    role: overrides.role || ("guest" as UserRole),
  };
}

export function givenAdminUserProps(overrides: UserPropsOverrides = {}) {
  return givenValidUserProps({
    ...overrides,
    role: "admin" as UserRole,
  });
}

export function givenEmptyNameUserProps(overrides: UserPropsOverrides = {}) {
  return givenValidUserProps({
    ...overrides,
    name: "",
  });
}

export function givenInvalidRoleUserProps(overrides: UserPropsOverrides = {}) {
  return givenValidUserProps({
    ...overrides,
    role: "invalid_role" as UserRole,
  });
}

/**
 * User entity builders
 */

export function givenValidUser(overrides: UserPropsOverrides = {}): User {
  const props = givenValidUserProps(overrides);
  return User.create(props).getOrThrow();
}

export function givenGuestUser(overrides: UserPropsOverrides = {}): User {
  const props = givenValidUserProps({
    role: "guest" as UserRole,
    ...overrides,
  });
  return User.create(props).getOrThrow();
}

export function givenAdminUser(overrides: UserPropsOverrides = {}): User {
  const props = givenAdminUserProps(overrides);
  return User.create(props).getOrThrow();
}

/**
 * User event test data builders
 */

export interface UserEventTestData {
  userId: UserId;
  email: Email;
}

export const givenUserEventTestData = (): UserEventTestData => ({
  userId: givenValidUserId(),
  email: givenValidEmail(),
});
