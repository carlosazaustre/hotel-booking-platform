import { givenBookingPropsWithNoRooms, givenValidBookingId, givenValidBookingProps } from "@/test/fixtures";
import type { BookingCreatedEvent } from "@/bookings/domain/events/booking-events";
import { Booking } from "@/bookings/domain/entities/booking";

describe("Booking", () => {
  it("should create a valid booking", () => {
    // Given
    const props = givenValidBookingProps();
    // When
    const result = Booking.create(props);
    const booking = result.getOrThrow();
    // Then
    expect(booking.id.value).toEqual(props.id);
    expect(booking.guestId.value).toEqual(props.guestId);
    expect(booking.roomIds.map((r) => r.value)).toEqual(props.roomIds);
    expect(booking.dateRange.checkIn).toEqual(props.checkInDate);
    expect(booking.dateRange.checkOut).toEqual(props.checkOutDate);
    expect(booking.status.value).toEqual(props.status);
    expect(booking.totalPrice.amount).toEqual(props.totalAmount);
    expect(booking.totalPrice.currency).toEqual(props.totalCurrency);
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

  describe("Booking Confirmation", () => {
    it("should confirm a pending booking successfully", () => {
      // Given
      const props = givenValidBookingProps({ status: "pending" });
      const booking = Booking.create(props).getOrThrow();
      
      // When
      const result = booking.confirm();
      
      // Then
      expect(result.isRight()).toBe(true);
      expect(booking.status.value).toBe("confirmed");
    });

    it("should emit BookingConfirmedEvent when confirming a booking", () => {
      // Given
      const props = givenValidBookingProps({ status: "pending" });
      const booking = Booking.create(props).getOrThrow();
      // Clear creation event
      booking.pullDomainEvents();
      
      // When
      booking.confirm();
      const events = booking.pullDomainEvents();
      
      // Then
      expect(events.length).toBe(1);
      const event = events[0];
      expect(event.eventName()).toBe("booking.confirmed");
      expect(event.aggregateId()).toBe(booking.id.value);
    });

    it("should not confirm a booking that is not in pending status", () => {
      // Given
      const props = givenValidBookingProps({ status: "confirmed" });
      const booking = Booking.create(props).getOrThrow();
      
      // When
      const result = booking.confirm();
      
      // Then
      expect(result.isLeft()).toBe(true);
      const error = result.getLeft();
      expect(error.name).toBe("InvalidBookingStatusTransitionError");
    });

    it("should not confirm a cancelled booking", () => {
      // Given
      const props = givenValidBookingProps({ status: "cancelled" });
      const booking = Booking.create(props).getOrThrow();
      
      // When
      const result = booking.confirm();
      
      // Then
      expect(result.isLeft()).toBe(true);
      const error = result.getLeft();
      expect(error.name).toBe("InvalidBookingStatusTransitionError");
    });
  });
});
