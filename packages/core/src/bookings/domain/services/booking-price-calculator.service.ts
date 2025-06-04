import { Money, type MoneyCurrencyValue } from "../../../_shared/value-objects/money";
import type { RoomRepository } from "../../../rooms/domain/repositories/room-repository";
import type { RoomId } from "../../../rooms/domain/value-objects/room-id";

/**
 * Interface for booking price calculation services.
 * 
 * Defines the contract for calculating total booking prices and individual room prices.
 */
export interface BookingPriceCalculator {
  /**
   * Calculates the total price for multiple rooms.
   * 
   * @param roomsId - Array of room IDs to calculate price for
   * @returns Promise resolving to the total Money amount
   */
  calculateTotalPrice(roomsId: RoomId[]): Promise<Money>;

  /**
   * Gets the price for a single room.
   * 
   * @param roomId - The room ID to get price for
   * @returns Promise resolving to the room's Money price
   */
  getRoomPrice(roomId: RoomId): Promise<Money>;
}

/**
 * Service for calculating booking prices based on room rates.
 * 
 * This domain service handles the business logic for calculating total booking costs
 * by aggregating individual room prices. Assumes all rooms use the same currency.
 * 
 * @example
 * ```typescript
 * const calculator = new BookingPriceCalculatorService(roomRepository);
 * const totalPrice = await calculator.calculateTotalPrice([roomId1, roomId2]);
 * console.log(`Total: ${totalPrice.toString()}`);
 * ```
 */
export class BookingPriceCalculatorService implements BookingPriceCalculator {
  constructor(private readonly roomRepository: RoomRepository) {}

  /**
   * Calculates the total price for booking multiple rooms.
   * 
   * @param roomsId - Array of room IDs to include in the booking
   * @returns Promise resolving to the total booking price
   * @throws Error if any room is not found or if price calculation fails
   * 
   * @example
   * ```typescript
   * const total = await calculator.calculateTotalPrice([roomId1, roomId2]);
   * console.log(`Booking total: ${total.amount} ${total.currency}`);
   * ```
   */
  async calculateTotalPrice(roomsId: RoomId[]): Promise<Money> {
    const rooms = await Promise.all(roomsId.map((id) => this.roomRepository.findById(id)));

    let totalAmount = 0;
    let currency = "";

    for (const room of rooms) {
      if (!room) throw new Error("Room not found");

      totalAmount += room.price.amount;
      currency = room.price.currency; // Assuming all rooms have the same currency
    }

    const result = Money.create({ amount: totalAmount, currency: currency as MoneyCurrencyValue });
    if (result.isLeft()) {
      throw result.getLeft();
    }

    return result.getRight();
  }

  /**
   * Gets the price for a specific room.
   * 
   * @param roomId - The ID of the room to get price for
   * @returns Promise resolving to the room's price
   * @throws Error if the room is not found or if price creation fails
   * 
   * @example
   * ```typescript
   * const roomPrice = await calculator.getRoomPrice(roomId);
   * console.log(`Room price: ${roomPrice.toString()}`);
   * ```
   */
  async getRoomPrice(roomId: RoomId): Promise<Money> {
    const room = await this.roomRepository.findById(roomId);
    if (!room) throw new Error("Room not found");

    const result = Money.create({ amount: room.price.amount, currency: room.price.currency as MoneyCurrencyValue });
    if (result.isLeft()) {
      throw result.getLeft();
    }

    return result.getRight();
  }
}
