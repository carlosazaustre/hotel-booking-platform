import { givenEqualsDates, givenInvalidDates, givenValidDates } from "@/test/fixtures";
import { DateRange } from "@/bookings/domain/value-objects/date-range";

describe("DateRange - Value Object", () => {
  it("should create a valid date range", () => {
    // Given
    const { checkIn, checkOut } = givenValidDates();
    // When
    const dateRange = DateRange.create(checkIn, checkOut).getOrThrow();
    // Then
    expect(dateRange.checkIn).toEqual(checkIn);
    expect(dateRange.checkOut).toEqual(checkOut);
  });

  it("should return an error for invalid date range", () => {
    // Given
    const { checkIn, checkOut } = givenInvalidDates();
    // When
    const result = DateRange.create(checkIn, checkOut);
    // Then
    expect(result.isLeft()).toBe(true);
    const error = result.getLeft();
    expect(error.name).toBe("InvalidDateRangeError");
    expect(error.message).toBe("Check-in date must be before check-out date");
  });

  it("should return an error for equal dates", () => {
    // Given
    const { checkIn, checkOut } = givenEqualsDates();
    // When
    const result = DateRange.create(checkIn, checkOut);
    // Then
    expect(result.isLeft()).toBe(true);
    const error = result.getLeft();
    expect(error.name).toBe("InvalidDateRangeError");
    expect(error.message).toBe("Check-in date must be before check-out date");
  });

  it("should compare equality of date ranges", () => {
    // Given
    const { checkIn, checkOut } = givenValidDates();
    const dateRange1 = DateRange.create(checkIn, checkOut).getOrThrow();
    const dateRange2 = DateRange.create(checkIn, checkOut).getOrThrow();
    const dateRange3 = DateRange.create(new Date("2024-09-02"), new Date("2024-09-08")).getOrThrow();
    // When
    const areEqual1 = dateRange1.equals(dateRange2);
    const areEqual2 = dateRange1.equals(dateRange3);
    // Then
    expect(areEqual1).toBe(true);
    expect(areEqual2).toBe(false);
  });
});
