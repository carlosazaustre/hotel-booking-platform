import { vi } from "vitest";
import { Money, MoneyCurrencyValue } from "../../src/_shared/value-objects/money";
import type { BookingPriceCalculator } from "../../src/bookings/domain/services/booking-price-calculator.service";
import type { RoomId } from "../../src/rooms/domain/value-objects/room-id";

/**
 * Creates a mocked BookingPriceCalculator for testing purposes.
 *
 * @returns A mocked BookingPriceCalculator with jest/vitest spy functions
 */
export function givenMockedBookingPriceCalculator(): BookingPriceCalculator {
  return {
    calculateTotalPrice: vi.fn(),
    getRoomPrice: vi.fn(),
  } as BookingPriceCalculator;
}

/**
 * Configures the price calculator mock to return a specific total price.
 *
 * @param calculator - The mocked calculator instance
 * @param totalAmount - The total amount to return
 * @param currency - The currency to use (defaults to "USD")
 */
export function givenPriceCalculatorReturns(
  calculator: BookingPriceCalculator,
  totalAmount: number,
  currency = MoneyCurrencyValue.USD,
): void {
  const money = Money.create({ amount: totalAmount, currency });
  if (money.isLeft()) {
    throw new Error("Invalid money configuration in test");
  }

  vi.mocked(calculator.calculateTotalPrice).mockResolvedValue(money.getRight());
}

/**
 * Configures the price calculator mock to throw an error.
 *
 * @param calculator - The mocked calculator instance
 * @param error - The error to throw
 */
export function givenPriceCalculatorThrows(calculator: BookingPriceCalculator, error: Error): void {
  vi.mocked(calculator.calculateTotalPrice).mockRejectedValue(error);
}
