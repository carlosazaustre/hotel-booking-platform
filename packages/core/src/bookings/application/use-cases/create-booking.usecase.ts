import { Either } from "../../../_shared/domain/either";
import type { ValidationError } from "../../../_shared/validation/validation-error";
import type { Money } from "../../../_shared/value-objects/money";
import { MoneyCurrencyValue, Money as MoneyVO } from "../../../_shared/value-objects/money";
import { Payment } from "../../../payments/domain/entities/payment";
import type { PaymentRepository } from "../../../payments/domain/repositories/payment-repository";
import { PaymentId } from "../../../payments/domain/value-objects/payment-id";
import { Provider } from "../../../payments/domain/value-objects/provider";
import type { RoomRepository } from "../../../rooms/domain/repositories/room-repository";
import type { RoomId } from "../../../rooms/domain/value-objects/room-id";
import { RoomId as RoomIdVO } from "../../../rooms/domain/value-objects/room-id";
import type { UserRepository } from "../../../users/domain/repositories/user-repository";
import type { UserId } from "../../../users/domain/value-objects/user-id";
import { UserId as UserIdVO } from "../../../users/domain/value-objects/user-id";
import { Booking } from "../../domain/entities/booking";
import type { BookingRepository } from "../../domain/respositories/BookingRepository";
import type { BookingPriceCalculator } from "../../domain/services/booking-price-calculator.service";
import { BookingId } from "../../domain/value-objects/booking-id";
import { BookingStatus } from "../../domain/value-objects/booking-status";
import { DateRange } from "../../domain/value-objects/date-range";
import type { CreateBookingDTO, CreateBookingResponseDTO } from "../dtos/create-booking.dto";
import {
  ApplicationInvalidBookingDataError,
  ApplicationNoRoomsProvidedError,
  ApplicationRoomNotAvailableError,
  ApplicationRoomNotFoundError,
  ApplicationUserNotFoundError,
} from "../errors/application-booking.error";

/**
 * Use case for creating a new booking with payment processing.
 *
 * This use case handles the complete booking flow:
 * 1. Validates the requesting user exists
 * 2. Validates all requested rooms exist and are available
 * 3. Calculates the total price using the booking price calculator domain service
 * 4. Creates a booking in pending status
 * 5. Creates a payment record for the booking
 * 6. Persists both booking and payment
 *
 * @example
 * ```typescript
 * const useCase = new CreateBookingUseCase(
 *   bookingRepository,
 *   roomRepository,
 *   paymentRepository,
 *   userRepository,
 *   bookingPriceCalculator
 * );
 *
 * const result = await useCase.execute({
 *   guestId: "user-123",
 *   roomIds: ["room-456"],
 *   checkInDate: "2024-06-01",
 *   checkOutDate: "2024-06-05",
 *   paymentProvider: "stripe"
 * });
 * ```
 */
export class CreateBookingUseCase {
  constructor(
    private readonly bookingRepository: BookingRepository,
    private readonly roomRepository: RoomRepository,
    private readonly paymentRepository: PaymentRepository,
    private readonly userRepository: UserRepository,
    private readonly bookingPriceCalculator: BookingPriceCalculator,
  ) {}

  /**
   * Executes the booking creation process.
   *
   * @param dto - The booking creation data
   * @returns Either a ValidationError or the booking creation response
   */
  async execute(dto: CreateBookingDTO): Promise<CreateBookingResponseDTO | ValidationError> {
    const errors: ValidationError[] = [];

    // 1. Validate input data and convert to value objects
    if (!dto.roomIds || dto.roomIds.length === 0) {
      return new ApplicationNoRoomsProvidedError();
    }

    const userIdResult = UserIdVO.generate(dto.guestId);
    if (userIdResult.isLeft()) {
      errors.push(userIdResult.getLeft());
    }

    const dateRangeResult = DateRange.create(new Date(dto.checkInDate), new Date(dto.checkOutDate));
    if (dateRangeResult.isLeft()) {
      errors.push(dateRangeResult.getLeft());
    }

    const providerResult = Provider.create(dto.paymentProvider);
    if (providerResult.isLeft()) {
      errors.push(providerResult.getLeft());
    }

    const roomIdsResults = dto.roomIds.map((id) => RoomIdVO.generate(id));
    const invalidRoomIds = roomIdsResults.filter((result) => result.isLeft());
    if (invalidRoomIds.length > 0) {
      errors.push(...invalidRoomIds.map((result) => result.getLeft()));
    }

    if (errors.length > 0) {
      return new ApplicationInvalidBookingDataError(errors);
    }

    const userId = userIdResult.getRight();
    const dateRange = dateRangeResult.getRight();
    const provider = providerResult.getRight();
    const roomIds = roomIdsResults.map((result) => result.getRight());

    // 2. Validate user exists
    const user = await this.userRepository.findById(userId);
    if (!user) {
      return new ApplicationUserNotFoundError(dto.guestId);
    }

    // 3. Validate rooms exist and are available
    const rooms = [];
    for (const roomId of roomIds) {
      const room = await this.roomRepository.findById(roomId);
      if (!room) {
        return new ApplicationRoomNotFoundError(roomId.value);
      }
      if (!room.isAvailable()) {
        return new ApplicationRoomNotAvailableError(roomId.value);
      }
      rooms.push(room);
    }

    // 4. Calculate total price using domain service
    try {
      const totalPrice = await this.bookingPriceCalculator.calculateTotalPrice(roomIds);

      // 5. Create booking with pending status
      const bookingStatusResult = BookingStatus.create("pending");
      if (bookingStatusResult.isLeft()) {
        return bookingStatusResult.getLeft();
      }
      const bookingStatus = bookingStatusResult.getRight();

      const bookingResult = Booking.create({
        guestId: userId,
        roomIds,
        dateRange,
        status: bookingStatus,
        totalPrice,
      });

      if (bookingResult.isLeft()) {
        return bookingResult.getLeft();
      }
      const booking = bookingResult.getRight();

      // 6. Create payment (automatically sets pending status)
      const paymentResult = Payment.create({
        bookingId: booking.id,
        userId,
        provider,
        amount: totalPrice,
        createdAt: new Date(),
      });

      if (paymentResult.isLeft()) {
        return paymentResult.getLeft();
      }
      const payment = paymentResult.getRight();

      // 7. Persist booking and payment
      await this.bookingRepository.save(booking);
      await this.paymentRepository.save(payment);

      // 8. Return success response
      return {
        bookingId: booking.id.value,
        paymentId: payment.id.value,
        totalAmount: totalPrice.amount,
        currency: totalPrice.currency,
        status: bookingStatus.value,
      };
    } catch (error) {
      // Handle domain service errors
      if (error instanceof Error) {
        return new ApplicationInvalidBookingDataError([error as ValidationError]);
      }
      throw error;
    }
  }
}
