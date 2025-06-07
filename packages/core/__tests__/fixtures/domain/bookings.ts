import { Money, MoneyCurrencyValue } from "../../../src/_shared/value-objects/money";
import { BookingId } from "../../../src/bookings/domain/value-objects/booking-id";
import { BookingStatus } from "../../../src/bookings/domain/value-objects/booking-status";
import { DateRange } from "../../../src/bookings/domain/value-objects/date-range";
import { givenValidMoney } from "../common";
import { givenValidRoomIds } from "./rooms";
import { givenValidUserId } from "./users";

// Value Objects test builders for Booking Domain
export function givenValidBookingId(uuid?: string): BookingId {
  return BookingId.generate(uuid).getOrThrow();
}

export function givenValidBookingStatus(): BookingStatus {
  return BookingStatus.create("confirmed").getOrThrow();
}

export function givenValidDateRange(): DateRange {
  return DateRange.create(new Date("2024-09-01"), new Date("2024-09-07")).getOrThrow();
}

// biome-ignore lint/suspicious/noExplicitAny: <It is a test fixture, using any is acceptable>
export function givenValidBookingProps(overrides: Partial<any> = {}) {
  const validMoney = givenValidMoney();

  return {
    id: givenValidBookingId(),
    guestId: givenValidUserId(),
    roomIds: givenValidRoomIds(),
    dateRange: givenValidDateRange(),
    status: givenValidBookingStatus(),
    totalPrice: validMoney, // Pass the Money value object directly
    ...overrides,
  };
}

export function givenBookingPropsWithNoRooms() {
  return {
    ...givenValidBookingProps(),
    roomIds: [],
  };
}

export function givenBookingPropsWithZeroTotalPrice() {
  // Create a mock Money object that bypasses the validation
  const zeroMoney = Object.create(Money.prototype);
  Object.assign(zeroMoney, {
    amount: 0,
    currency: MoneyCurrencyValue.USD,
    _value: { amount: 0, currency: MoneyCurrencyValue.USD },
  });

  return {
    ...givenValidBookingProps(),
    totalPrice: zeroMoney,
  };
}

// Import Booking entity to create actual booking instances
import { Booking } from "../../../src/bookings/domain/entities/booking";
import type { RoomId } from "../../../src/rooms/domain/value-objects/room-id";

interface BookingOverrides {
  roomIds?: RoomId[];
  status?: string;
  checkOut?: Date;
}

/**
 * Creates a valid booking entity for testing
 */
export function givenValidBooking(overrides: BookingOverrides = {}): Booking {
  const defaultCheckOut = new Date();
  defaultCheckOut.setDate(defaultCheckOut.getDate() + 7); // 7 days from now

  let bookingProps = givenValidBookingProps();

  // Apply overrides
  if (overrides.roomIds) {
    bookingProps = { ...bookingProps, roomIds: overrides.roomIds };
  }

  if (overrides.status) {
    const statusResult = BookingStatus.create(overrides.status);
    if (statusResult.isRight()) {
      bookingProps = { ...bookingProps, status: statusResult.getRight() };
    }
  }

  if (overrides.checkOut) {
    const checkIn = new Date();
    checkIn.setDate(overrides.checkOut.getDate() - 3); // 3 days before checkout
    const dateRangeResult = DateRange.create(checkIn, overrides.checkOut);
    if (dateRangeResult.isRight()) {
      bookingProps = { ...bookingProps, dateRange: dateRangeResult.getRight() };
    }
  }

  return Booking.create(bookingProps).getOrThrow();
}
