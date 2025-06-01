import { Money, type MoneyCurrencyValue } from "../../../_shared/value-objects/money";
import type { RoomRepository } from "../../../rooms/domain/repositories/room-repository";
import type { RoomId } from "../../../rooms/domain/value-objects/room-id";

export interface BookingPriceCalculator {
  calculateTotalPrice(roomsId: RoomId[]): Promise<Money>;
  getRoomPrice(roomId: RoomId): Promise<Money>;
}

export class BookingPriceCalculatorService implements BookingPriceCalculator {
  constructor(private readonly roomRepository: RoomRepository) {}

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
