import type { UserRole } from "../../users/domain/entities/user";
import { Email } from "../../users/domain/value-objects/email";
import { Password } from "../../users/domain/value-objects/password";
import { UserId } from "../../users/domain/value-objects/user-id";
import {
  givenAnotherValidEmailString,
  givenAnotherValidUuid,
  givenValidEmailString,
  givenValidPasswordString,
  givenValidUuid,
} from "./primitives";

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
export function givenInvalidEmail(email?: string): Email {
  return Email.create(email || "invalid-email").getOrThrow();
}

export function givenAnotherEmail(email?: string): Email {
  return Email.create(email || givenAnotherValidEmailString()).getOrThrow();
}

export function givenValidPassword(password?: string): Password {
  return Password.create(password || givenValidPasswordString()).getOrThrow();
}

/**
 * User entities test builders
 */

export interface UserPropsOverrides {
  id?: UserId;
  name?: string;
  email?: Email;
  password?: Password;
  role?: UserRole;
}

export function givenValidUserProps(overrides: UserPropsOverrides = {}) {
  return {
    id: overrides.id || givenValidUserId(),
    name: overrides.name !== undefined ? overrides.name : "Test User",
    email: overrides.email || givenValidEmail(),
    password: overrides.password || givenValidPassword(),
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
