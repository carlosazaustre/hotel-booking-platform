import { BookingId } from "../../bookings/domain/value-objects/booking-id";
import { BookingStatus } from "../../bookings/domain/value-objects/booking-status";
import { DateRange } from "../../bookings/domain/value-objects/date-range";
import { givenValidMoney, givenValidRoomIds, givenValidUserId } from "../fixtures";
import { Money, MoneyCurrencyValue } from "../value-objects/money";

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
