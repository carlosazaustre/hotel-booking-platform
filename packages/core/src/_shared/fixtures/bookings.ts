import { BookingId } from "../../booking/domain/value-objects/booking-id";
import { BookingStatus } from "../../booking/domain/value-objects/booking-status";
import { DateRange } from "../../booking/domain/value-objects/date-range";
import { givenValidRoomIds, givenValidUserId } from "../fixtures";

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
  return {
    id: givenValidBookingId(),
    guestId: givenValidUserId(),
    roomIds: givenValidRoomIds(),
    dateRange: givenValidDateRange(),
    status: givenValidBookingStatus(),
    totalPrice: 300,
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
  return {
    ...givenValidBookingProps(),
    totalPrice: 0,
  };
}
