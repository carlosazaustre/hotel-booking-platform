import { describe, expect, it } from "vitest";
import {
  expectEventProperties,
  expectTimestampWithinRange,
  testAggregateId,
  testEventName,
} from "../../../__tests__/fixtures/common";
import { givenUserEventTestData } from "../../../__tests__/fixtures/domain/users";
import { UserRegisteredDomainEvent } from "./user-registered.event";

describe("UserRegisteredDomainEvent", () => {
  describe("constructor", () => {
    it("should create a user registered event with valid properties", () => {
      // Given
      const { userId, email } = givenUserEventTestData();
      const userRole = "guest";

      // When
      const event = new UserRegisteredDomainEvent(userId, email, userRole);

      // Then
      expectEventProperties(event, { userId, email, userRole });
    });

    it("should create event with current timestamp", () => {
      // Given
      const { userId, email } = givenUserEventTestData();
      const userRole = "admin";
      const beforeCreation = Date.now();

      // When
      const event = new UserRegisteredDomainEvent(userId, email, userRole);

      // Then
      const afterCreation = Date.now();
      expectTimestampWithinRange(event, beforeCreation, afterCreation);
    });

    it("should handle different user roles", () => {
      // Given
      const { userId, email } = givenUserEventTestData();
      const roles = ["guest", "admin", "staff", "manager"];

      // When & Then
      for (const role of roles) {
        const event = new UserRegisteredDomainEvent(userId, email, role);
        expect(event.userRole).toBe(role);
      }
    });
  });

  describe("eventName", () => {
    it("should return the correct event name", () => {
      const { userId, email } = givenUserEventTestData();
      testEventName(() => new UserRegisteredDomainEvent(userId, email, "guest"), "user.registered");
    });
  });

  describe("aggregateId", () => {
    it("should return the user id as string", () => {
      const { userId, email } = givenUserEventTestData();
      testAggregateId(
        () => new UserRegisteredDomainEvent(userId, email, "guest"),
        (event) => event.userId.value,
      );
    });
  });
});
