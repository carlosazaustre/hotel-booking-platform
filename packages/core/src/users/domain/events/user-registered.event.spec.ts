import { describe, expect, it } from "vitest";
import { givenValidEmail, givenValidUserId } from "../../../__tests__/fixtures/domain/users";
import { UserRegisteredDomainEvent } from "./user-registered.event";

describe("UserRegisteredDomainEvent", () => {
  describe("constructor", () => {
    it("should create a user registered event with valid properties", () => {
      // Given
      const userId = givenValidUserId();
      const email = givenValidEmail();
      const userRole = "guest";

      // When
      const event = new UserRegisteredDomainEvent(userId, email, userRole);

      // Then
      expect(event.userId).toBe(userId);
      expect(event.email).toBe(email);
      expect(event.userRole).toBe(userRole);
      expect(event.occurredOn).toBeInstanceOf(Date);
      expect(event.occurredOn.getTime()).toBeLessThanOrEqual(Date.now());
    });

    it("should create event with current timestamp", () => {
      // Given
      const userId = givenValidUserId();
      const email = givenValidEmail();
      const userRole = "admin";
      const beforeCreation = Date.now();

      // When
      const event = new UserRegisteredDomainEvent(userId, email, userRole);

      // Then
      const afterCreation = Date.now();
      expect(event.occurredOn.getTime()).toBeGreaterThanOrEqual(beforeCreation);
      expect(event.occurredOn.getTime()).toBeLessThanOrEqual(afterCreation);
    });

    it("should handle different user roles", () => {
      // Given
      const userId = givenValidUserId();
      const email = givenValidEmail();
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
      // Given
      const userId = givenValidUserId();
      const email = givenValidEmail();
      const event = new UserRegisteredDomainEvent(userId, email, "guest");

      // When
      const eventName = event.eventName();

      // Then
      expect(eventName).toBe("user.registered");
    });
  });

  describe("aggregateId", () => {
    it("should return the user id as string", () => {
      // Given
      const userId = givenValidUserId();
      const email = givenValidEmail();
      const event = new UserRegisteredDomainEvent(userId, email, "guest");

      // When
      const aggregateId = event.aggregateId();

      // Then
      expect(aggregateId).toBe(userId.value);
      expect(typeof aggregateId).toBe("string");
    });
  });
});
