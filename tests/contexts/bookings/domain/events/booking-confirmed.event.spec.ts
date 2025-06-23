import {
  expectEventProperties,
  expectTimestampWithinRange,
  testAggregateId,
  testEventName,
} from "@/test/fixtures/common";
import { givenValidBookingId } from "@/test/fixtures/domain/bookings";
import { givenValidUserId } from "@/test/fixtures/domain/users";
import { describe, it } from "vitest";
import { BookingConfirmedEvent } from "@/bookings/domain/events/booking-events";

describe("BookingConfirmedEvent", () => {
  describe("constructor", () => {
    it("should create a booking confirmed event with valid properties", () => {
      // Given
      const bookingId = givenValidBookingId();
      const guestId = givenValidUserId();

      // When
      const event = new BookingConfirmedEvent(bookingId, guestId);

      // Then
      expectEventProperties(event, { bookingId, guestId });
    });

    it("should create event with current timestamp", () => {
      // Given
      const bookingId = givenValidBookingId();
      const guestId = givenValidUserId();
      const beforeCreation = Date.now();

      // When
      const event = new BookingConfirmedEvent(bookingId, guestId);

      // Then
      const afterCreation = Date.now();
      expectTimestampWithinRange(event, beforeCreation, afterCreation);
    });
  });

  describe("eventName", () => {
    it("should return the correct event name", () => {
      const bookingId = givenValidBookingId();
      const guestId = givenValidUserId();
      testEventName(() => new BookingConfirmedEvent(bookingId, guestId), "booking.confirmed");
    });
  });

  describe("aggregateId", () => {
    it("should return the booking id as string", () => {
      const bookingId = givenValidBookingId();
      const guestId = givenValidUserId();
      testAggregateId(
        () => new BookingConfirmedEvent(bookingId, guestId),
        (event) => event.bookingId.value,
      );
    });
  });
});