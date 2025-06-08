import { givenBookingPropsWithNoRooms, givenValidBookingId, givenValidBookingProps } from "@/test/fixtures";
import type { BookingCreatedEvent } from "../events/booking-events";
import { Booking } from "./booking";

describe("Booking", () => {
  it("should create a valid booking", () => {
    // Given
    const props = givenValidBookingProps();
    // When
    const result = Booking.create(props);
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

  describe("createFromPrimitives", () => {
    it("should create a booking from primitive data", () => {
      // Given
      const primitiveProps = {
        guestId: "550e8400-e29b-41d4-a716-446655440000",
        checkInDate: "2024-06-01T00:00:00.000Z",
        checkOutDate: "2024-06-05T00:00:00.000Z",
        status: "confirmed",
        totalPriceAmount: 199.99,
        totalPriceCurrency: "USD",
        roomIds: ["550e8400-e29b-41d4-a716-446655440001"],
      };
      
      // When
      const bookingResult = Booking.createFromPrimitives(primitiveProps);
      
      // Then
      expect(bookingResult.isRight()).toBe(true);
      const booking = bookingResult.getRight();
      expect(booking.guestId.value).toBe("550e8400-e29b-41d4-a716-446655440000");
      expect(booking.status.value).toBe("confirmed");
      expect(booking.totalPrice.amount).toBe(199.99);
      expect(booking.totalPrice.currency).toBe("USD");
      expect(booking.roomIds).toHaveLength(1);
    });

    it("should return validation error for empty room list", () => {
      // Given
      const primitiveProps = {
        guestId: "550e8400-e29b-41d4-a716-446655440000",
        checkInDate: "2024-06-01T00:00:00.000Z",
        checkOutDate: "2024-06-05T00:00:00.000Z",
        status: "confirmed",
        totalPriceAmount: 199.99,
        totalPriceCurrency: "USD",
        roomIds: [], // Empty room list
      };
      
      // When
      const bookingResult = Booking.createFromPrimitives(primitiveProps);
      
      // Then
      expect(bookingResult.isLeft()).toBe(true);
    });

    it("should return validation error for invalid date range", () => {
      // Given
      const primitiveProps = {
        guestId: "550e8400-e29b-41d4-a716-446655440000",
        checkInDate: "2024-06-05T00:00:00.000Z", // Check-in after check-out
        checkOutDate: "2024-06-01T00:00:00.000Z",
        status: "confirmed",
        totalPriceAmount: 199.99,
        totalPriceCurrency: "USD",
        roomIds: ["550e8400-e29b-41d4-a716-446655440001"],
      };
      
      // When
      const bookingResult = Booking.createFromPrimitives(primitiveProps);
      
      // Then
      expect(bookingResult.isLeft()).toBe(true);
    });

    it("should emit BookingCreatedEvent when created from primitives", () => {
      // Given
      const primitiveProps = {
        guestId: "550e8400-e29b-41d4-a716-446655440000",
        checkInDate: "2024-06-01T00:00:00.000Z",
        checkOutDate: "2024-06-05T00:00:00.000Z",
        status: "confirmed",
        totalPriceAmount: 199.99,
        totalPriceCurrency: "USD",
        roomIds: ["550e8400-e29b-41d4-a716-446655440001"],
      };
      
      // When
      const bookingResult = Booking.createFromPrimitives(primitiveProps);
      
      // Then
      expect(bookingResult.isRight()).toBe(true);
      const booking = bookingResult.getRight();
      const events = booking.pullDomainEvents();
      expect(events).toHaveLength(1);
      expect(events[0].eventName()).toBe("booking.created");
    });
  });
});
