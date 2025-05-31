/**
 * Primitive test data builders for common data types
 */

// UUID builders
export function givenValidUuid(): string {
  return "123e4567-e89b-12d3-a456-426614174000";
}
export function givenAnotherValidUuid(): string {
  return "123e4567-e89b-12d3-a456-426614174001";
}
export function givenInvalidUuid(): string {
  return "invalid-uuid-format";
}

// String builders
export function givenEmptyString(): string {
  return "";
}
export function givenWhitespaceString(): string {
  return "   ";
}

// Email string builders
export function givenValidEmailString(): string {
  return "user@example.com";
}
export function givenAnotherValidEmailString(): string {
  return "another@example.com";
}
export function givenInvalidEmailString(): string {
  return "invalid-email";
}

// Password string builders
export function givenValidPasswordString(): string {
  return "ValidPassword123!";
}
export function givenWeakPasswordString(): string {
  return "weak";
}
export function givenPasswordsWithoutComplexity(): string[] {
  return ["alllowercase", "ALLUPPERCASE", "12345678", "NoNumbers!"];
}

// Number builders
export function givenValidPrice(): number {
  return 99.25;
}
export function givenZeroPrice(): number {
  return 0;
}
export function givenNegativeNumber(): number {
  return -10;
}
export function givenHighPrecisionNumber(): number {
  return 12.34567;
}

// Room specific primitive strings
export function givenValidRoomNumberString(): string {
  return "101A";
}
export function givenInvalidRoomNumberString(): string {
  return "##11--@@$";
}
export function givenValidRoomTypeString(): string {
  return "double";
}
export function givenInvalidRoomTypeString(): string {
  return "invalidType";
}
export function givenValidRoomStatusString(): string {
  return "available";
}
export function givenAnotherValidRoomStatusString(): string {
  return "maintenance";
}
export function givenInvalidRoomStatusString(): string {
  return "invalid";
}
export function givenValidRoomTypeUpperCaseString(): string {
  return "DOUBLE";
}

// Capacity number builders
export function givenValidCapacityNumber(): number {
  return 2;
}

export function givenCapacityZero(): number {
  return 0;
}

export function givenCapacityNegative(): number {
  return -1;
}

export function givenCapacityTooHigh(): number {
  return 100;
}

export function givenNonIntegerCapacity(): number {
  return 2.5;
}

// Booking specific primitive string
export function givenInvalidBookingStatusString() {
  return "invalid_status";
}
export function givenValidBookingStatusString() {
  return "confirmed";
}
export function givenValidBookingStatusUpperString() {
  return "CHECKED_IN";
}

// Date builders
export function givenValidDates() {
  return {
    checkIn: new Date("2024-09-01"),
    checkOut: new Date("2024-09-07"),
  };
}

export function givenInvalidDates() {
  return {
    checkIn: new Date("2023-09-07"),
    checkOut: new Date("2023-09-01"),
  };
}

export function givenEqualsDates() {
  return {
    checkIn: new Date("2024-09-01"),
    checkOut: new Date("2024-09-01"),
  };
}
