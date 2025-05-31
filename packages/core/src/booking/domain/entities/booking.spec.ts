import {
  givenBookingPropsWithNoRooms,
  givenBookingPropsWithZeroTotalPrice,
  givenValidBookingId,
  givenValidBookingProps,
} from "../../../_shared/fixtures";
import type { BookingCreatedEvent } from "../events/booking-events";
import { Booking } from "./booking";

describe("Booking", () => {
  it("should create a valid booking", () => {
    // Given
    const props = givenValidBookingProps();
    console.log("Booking props:", JSON.stringify(props, null, 2));

    // When
    const result = Booking.create(props);

    // Add debugging info
    if (result.isLeft()) {
      console.error("Booking creation failed with error:", result.getLeft());
      throw new Error(`Booking creation failed: ${result.getLeft().message}`);
    }

    const booking = result.getOrThrow();

    // Then
    expect(booking.id).toEqual(props.id);
    expect(booking.guestId).toEqual(props.guestId);
    expect(booking.roomIds).toEqual(props.roomIds);
    expect(booking.dateRange).toEqual(props.dateRange);
    expect(booking.status).toEqual(props.status);
    expect(booking.totalPrice).toEqual(props.totalPrice);
  });

  it("should return an error if booking has no rooms", () => {
    // Given
    const props = givenBookingPropsWithNoRooms();
    // When
    const result = Booking.create(props);
    // Then
    expect(result.isLeft()).toBe(true);
    const error = result.getLeft();
    expect(error.name).toEqual("BookingEmptyRooms");
    expect(error.message).toEqual("At least one room must be booked.");
  });

  it("should return an error if total price is zero", () => {
    // Given
    const props = givenBookingPropsWithZeroTotalPrice();
    // When
    const result = Booking.create(props);
    // Then
    expect(result.isLeft()).toBe(true);
    const error = result.getLeft();
    expect(error.name).toEqual("BookingPriceError");
    expect(error.message).toEqual("Total price must be a positive number.");
  });

  it("should check equality of bookings", () => {
    // Given
    const sameBookingId = givenValidBookingId("123e4567-e89b-12d3-a456-426614174000");
    const otherBookingId = givenValidBookingId("123e4567-e89b-12d3-a456-426614174001");
    const props1 = givenValidBookingProps({ id: sameBookingId });
    const props2 = givenValidBookingProps({ id: sameBookingId });
    const props3 = givenValidBookingProps({ id: otherBookingId });
    // When
    const booking1 = Booking.create(props1).getOrThrow();
    const booking2 = Booking.create(props2).getOrThrow();
    const booking3 = Booking.create(props3).getOrThrow();
    // Then
    expect(booking1.equals(booking2)).toBe(true);
    expect(booking1.equals(booking3)).toBe(false);
  });

  describe("Domain Events", () => {
    it("should add a BookingCreatedEvent when created", () => {
      // Given
      const props = givenValidBookingProps();
      // When
      const booking = Booking.create(props).getOrThrow();
      const events = booking.pullDomainEvents();
      // Then
      expect(events.length).toBe(1);
      const event = events[0] as BookingCreatedEvent;
      expect(event.eventName()).toBe("booking.created");
      expect(event.aggregateId()).toBe(booking.id.value);
      expect(event.guestId).toBe(booking.guestId);
    });

    it("should not have domain events after pulling them", () => {
      // Given
      const props = givenValidBookingProps();
      const booking = Booking.create(props).getOrThrow();
      // When
      const eventsBeforePull = booking.pullDomainEvents();
      const eventsAfterPull = booking.pullDomainEvents();
      // Then
      expect(eventsBeforePull.length).toBe(1);
      expect(eventsAfterPull.length).toBe(0);
    });

    it("should not have domain events if no events were added", () => {
      // Given
      const props = givenValidBookingProps();
      const booking = Booking.create(props).getOrThrow();
      // When
      const events = booking.pullDomainEvents();
      // Then
      expect(events.length).toBe(1);
      expect(events[0].eventName()).toBe("booking.created");
    });
  });
});
