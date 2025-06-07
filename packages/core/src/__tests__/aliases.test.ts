import { describe, it, expect } from "vitest";

// Test imports with aliases
import { ValidationError } from "@/shared/validation/validation-error";
import { Either } from "@/shared/domain/either";
import { Id } from "@/shared/value-objects/id";
import { AuthToken } from "@/auth/domain/value-objects/auth-token";
import { User } from "@/users/domain/entities/user";
import { Room } from "@/rooms/domain/entities/room";
import { Booking } from "@/bookings/domain/entities/booking";
import { Payment } from "@/payments/domain/entities/payment";
import { givenValidUserId } from "@/test/fixtures";

describe("Path Aliases", () => {
  it("should be able to import from @/shared", () => {
    expect(ValidationError).toBeDefined();
    expect(Either).toBeDefined();
    expect(Id).toBeDefined();
  });

  it("should be able to import from @/auth", () => {
    expect(AuthToken).toBeDefined();
  });

  it("should be able to import from @/users", () => {
    expect(User).toBeDefined();
  });

  it("should be able to import from @/rooms", () => {
    expect(Room).toBeDefined();
  });

  it("should be able to import from @/bookings", () => {
    expect(Booking).toBeDefined();
  });

  it("should be able to import from @/payments", () => {
    expect(Payment).toBeDefined();
  });

  it("should be able to import from @/test", () => {
    expect(givenValidUserId).toBeDefined();
    expect(typeof givenValidUserId).toBe("function");
  });

  it("should be able to create instances using aliased imports", () => {
    const userId = givenValidUserId();
    expect(userId).toBeDefined();
    expect(userId.value).toBeDefined();
  });
});