import {
  givenEmptyString,
  givenInvalidBookingStatusString,
  givenValidBookingStatusString,
  givenValidBookingStatusUpperString,
} from "@/test/fixtures";
import { BookingStatus } from "@/bookings/domain/value-objects/booking-status";

describe("BookingStatus - Value Object", () => {
  it("should create a valid booking status", () => {
    // Given
    const validStatus = givenValidBookingStatusString();
    // When
    const status = BookingStatus.create(validStatus).getOrThrow();
    // Then
    expect(status.value).toBe("confirmed");
  });

  it("should return an error for invalid booking status", () => {
    // Given
    const status = givenInvalidBookingStatusString();
    // When
    const result = BookingStatus.create(status);
    // Then
    expect(result.isLeft()).toBe(true);
    const error = result.getLeft();
    expect(error.name).toBe("InvalidBookingStatusError");
    expect(error.message).toBe("Invalid booking status");
  });

  it("should return an error for empty string", () => {
    // Given
    const status = givenEmptyString();
    // When
    const result = BookingStatus.create(status);
    // Then
    expect(result.isLeft()).toBe(true);
    const error = result.getLeft();
    expect(error.name).toBe("BookingStatusRequiredError");
    expect(error.message).toBe("Booking status is required");
  });

  it("should create a valid booking status with upper case and normalized it", () => {
    // Given
    const statusUppercase = givenValidBookingStatusUpperString();
    // When
    const status = BookingStatus.create(statusUppercase).getOrThrow();
    // Then
    expect(status.value).toBe("checked_in");
  });

  it("should compare equality of booking statuses", () => {
    // Given
    const status1 = BookingStatus.create(givenValidBookingStatusString()).getOrThrow();
    const status2 = BookingStatus.create(givenValidBookingStatusString()).getOrThrow();
    const status3 = BookingStatus.create(givenValidBookingStatusUpperString()).getOrThrow();
    // When
    const areEqual1 = status1.equals(status2);
    const areEqual2 = status1.equals(status3);
    // Then
    expect(areEqual1).toBe(true);
    expect(areEqual2).toBe(false);
  });
});
