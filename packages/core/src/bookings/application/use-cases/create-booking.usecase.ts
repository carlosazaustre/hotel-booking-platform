import type { ValidationError } from "../../../_shared/validation/validation-error";
import type { Money } from "../../../_shared/value-objects/money";
import { Payment } from "../../../payments/domain/entities/payment";
import type { PaymentRepository } from "../../../payments/domain/repositories/payment-repository";
import { Provider } from "../../../payments/domain/value-objects/provider";
import type { Room } from "../../../rooms/domain/entities/room";
import type { RoomRepository } from "../../../rooms/domain/repositories/room-repository";
import { RoomId } from "../../../rooms/domain/value-objects/room-id";
import type { UserRepository } from "../../../users/domain/repositories/user-repository";
import { UserId } from "../../../users/domain/value-objects/user-id";
import { Booking } from "../../domain/entities/booking";
import type { BookingRepository } from "../../domain/repositories/BookingRepository";
import type { BookingPriceCalculator } from "../../domain/services/booking-price-calculator.service";
import type { BookingId } from "../../domain/value-objects/booking-id";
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
    // 1. Validate input data and convert to value objects
    const validation = this.validateInput(dto);
    if (
      validation instanceof ApplicationInvalidBookingDataError ||
      validation instanceof ApplicationNoRoomsProvidedError
    ) {
      return validation;
    }
    const { userId, dateRange, provider, roomIds } = validation;

    // 2. Validate user exists
    const user = await this.userRepository.findById(userId);
    if (!user) {
      return new ApplicationUserNotFoundError(dto.guestId);
    }

    // 3. Validate rooms exist and are available
    const roomsOrError = await this.validateRooms(roomIds);
    if (
      roomsOrError instanceof ApplicationRoomNotFoundError ||
      roomsOrError instanceof ApplicationRoomNotAvailableError
    ) {
      return roomsOrError;
    }

    try {
      // 4. Calculate total price using domain service
      const totalPrice = await this.bookingPriceCalculator.calculateTotalPrice(roomIds);

      // 5. Create booking with pending status
      const booking = this.createPendingBooking({
        guestId: userId,
        roomIds,
        dateRange,
        totalPrice,
      });

      if (booking instanceof Error) return booking;

      // 6. Create associated payment
      const payment = this.createPendingPayment({
        bookingId: booking.id,
        userId,
        provider,
        amount: totalPrice,
      });

      if (payment instanceof Error) return payment;

      // 7. Persist booking and payment
      await Promise.all([this.bookingRepository.save(booking), this.paymentRepository.save(payment)]);

      // 8. Return success response
      return {
        bookingId: booking.id.value,
        paymentId: payment.id.value,
        totalAmount: totalPrice.amount,
        currency: totalPrice.currency,
        status: booking.status.value,
      };
    } catch (error) {
      // Handle domain service errors
      if (error instanceof Error) {
        return new ApplicationInvalidBookingDataError([error as ValidationError]);
      }
      throw error;
    }
  }

  /**
   * Creates a Booking entity with pending status.
   * @param params - guestId, roomIds, dateRange, totalPrice
   * @returns Booking or ValidationError
   */
  private createPendingBooking(params: {
    guestId: UserId;
    roomIds: RoomId[];
    dateRange: DateRange;
    totalPrice: Money;
  }): Booking | ValidationError {
    const bookingStatusResult = BookingStatus.create("pending");

    if (bookingStatusResult.isLeft()) return bookingStatusResult.getLeft();
    const bookingStatus = bookingStatusResult.getRight();

    const bookingResult = Booking.create({
      guestId: params.guestId,
      roomIds: params.roomIds,
      dateRange: params.dateRange,
      status: bookingStatus,
      totalPrice: params.totalPrice,
    });

    if (bookingResult.isLeft()) return bookingResult.getLeft();

    return bookingResult.getRight();
  }

  /**
   * Creates a Payment entity associated with the booking, with pending status.
   * @param params - bookingId, userId, provider, amount
   * @returns Payment or ValidationError
   */
  private createPendingPayment(params: {
    bookingId: BookingId;
    userId: UserId;
    provider: Provider;
    amount: Money;
  }): Payment | ValidationError {
    const paymentResult = Payment.create({
      bookingId: params.bookingId,
      userId: params.userId,
      provider: params.provider,
      amount: params.amount,
      createdAt: new Date(),
    });

    if (paymentResult.isLeft()) return paymentResult.getLeft();

    return paymentResult.getRight();
  }

  /**
   * Validates the input DTO and converts it to Value Objects.
   *
   * @param dto - Input data for booking creation
   * @returns An object with validated value objects or a validation error
   */
  private validateInput(
    dto: CreateBookingDTO,
  ):
    | { userId: UserId; dateRange: DateRange; provider: Provider; roomIds: RoomId[] }
    | ApplicationInvalidBookingDataError
    | ApplicationNoRoomsProvidedError {
    const errors: ValidationError[] = [];
    if (!dto.roomIds || dto.roomIds.length === 0) {
      return new ApplicationNoRoomsProvidedError();
    }

    const userIdResult = UserId.generate(dto.guestId);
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

    const roomIdsResults = dto.roomIds.map((id) => RoomId.generate(id));
    const invalidRoomIds = roomIdsResults.filter((result) => result.isLeft());
    if (invalidRoomIds.length > 0) {
      errors.push(...invalidRoomIds.map((result) => result.getLeft()));
    }
    if (errors.length > 0) {
      return new ApplicationInvalidBookingDataError(errors);
    }

    return {
      userId: userIdResult.getRight(),
      dateRange: dateRangeResult.getRight(),
      provider: providerResult.getRight(),
      roomIds: roomIdsResults.map((result) => result.getRight()),
    };
  }

  /**
   * Validates that all rooms exist and are available.
   *
   * @param roomIds - List of RoomId to validate
   * @returns An array of Room entities if all exist and are available, or a domain error
   */
  private async validateRooms(
    roomIds: RoomId[],
  ): Promise<Room[] | ApplicationRoomNotFoundError | ApplicationRoomNotAvailableError> {
    const rooms: Room[] = [];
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

    return rooms;
  }
}
